import postgres from 'postgres';
import { createHash, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';

const cookieName = 'english_loop_device';
const maxBytes = 2_000_000;
let database: ReturnType<typeof postgres> | undefined;

function getDatabase(url: string) {
  database ??= postgres(url, { prepare: false, max: 2, connect_timeout: 10 });
  return database;
}

function settings() {
  const { DATABASE_URL: url, GUARDIAN_SYNC_CODE: code, GUARDIAN_SYNC_SUBJECT: subject } = process.env;
  return url && code && /^[0-9a-f]{64}$/i.test(code) && subject ? { url, code, subject } : null;
}

function digest(value: string) {
  return createHash('sha256').update(value).digest();
}

function matches(a: string, b: string) {
  return timingSafeEqual(digest(a), digest(b));
}

function sessionToken(config: NonNullable<ReturnType<typeof settings>>) {
  return digest(JSON.stringify([config.subject, config.code])).toString('hex');
}

function reply(data: object, status = 200) {
  return NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}

function authorized(request: NextRequest, config: NonNullable<ReturnType<typeof settings>>) {
  return matches(request.cookies.get(cookieName)?.value ?? '', sessionToken(config));
}

function sameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');
  return !origin || origin === request.nextUrl.origin;
}

export async function GET(request: NextRequest) {
  const config = settings();
  if (!config) return reply({ available: false });
  if (!authorized(request, config)) return reply({ available: true, connected: false });
  try {
    const sql = getDatabase(config.url);
    const [row] = await sql`
      SELECT revision, state FROM english_loop.guardian_device_snapshots s
      JOIN english_loop.families f ON f.id = s.family_id
      WHERE f.guardian_subject = ${config.subject}
    `;
    return reply({ available: true, connected: true, revision: row?.revision ?? 0, state: row?.state ?? null });
  } catch {
    return reply({ error: '동기화 기록을 불러오지 못했어요.' }, 503);
  }
}

export async function POST(request: NextRequest) {
  const config = settings();
  if (!config) return reply({ error: '동기화가 설정되지 않았어요.' }, 503);
  if (!sameOrigin(request)) return reply({}, 403);
  const body = await request.json().catch(() => null);
  if (typeof body?.code !== 'string' || !matches(body.code, config.code)) {
    return reply({ error: '보호자 연결 코드를 확인해 주세요.' }, 401);
  }

  try {
    const sql = getDatabase(config.url);
    await sql`INSERT INTO english_loop.families (guardian_subject) VALUES (${config.subject})
      ON CONFLICT (guardian_subject) DO NOTHING`;
    const response = reply({ connected: true });
    response.cookies.set(cookieName, sessionToken(config), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
    });
    return response;
  } catch {
    return reply({ error: '보호자 기기를 연결하지 못했어요.' }, 503);
  }
}

export async function PUT(request: NextRequest) {
  const config = settings();
  if (!config || !authorized(request, config)) return reply({}, 401);
  if (!sameOrigin(request)) return reply({}, 403);
  const raw = await request.text();
  if (Buffer.byteLength(raw) > maxBytes) return reply({}, 413);
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply({}, 400);
  }
  const { revision, state } = body ?? {};
  if (!Number.isSafeInteger(revision) || revision < 0 || !Array.isArray(state?.people) ||
      !state.records || typeof state.records !== 'object' || Array.isArray(state.records)) {
    return reply({}, 400);
  }

  try {
    const sql = getDatabase(config.url);
    const json = JSON.stringify(state);
    const [row] = revision === 0
      ? await sql`
          INSERT INTO english_loop.guardian_device_snapshots (family_id, state)
          SELECT id, ${json}::jsonb FROM english_loop.families WHERE guardian_subject = ${config.subject}
          ON CONFLICT (family_id) DO NOTHING RETURNING revision
        `
      : await sql`
          UPDATE english_loop.guardian_device_snapshots s
          SET state = ${json}::jsonb, revision = s.revision + 1, updated_at = now()
          FROM english_loop.families f WHERE f.id = s.family_id
          AND f.guardian_subject = ${config.subject} AND s.revision = ${revision}
          RETURNING s.revision
        `;
    return row ? reply({ revision: row.revision }) : reply({}, 409);
  } catch {
    return reply({ error: '동기화 기록을 저장하지 못했어요.' }, 503);
  }
}

export async function DELETE(request: NextRequest) {
  if (!sameOrigin(request)) return reply({}, 403);
  const response = reply({ connected: false });
  response.cookies.delete(cookieName);
  return response;
}
