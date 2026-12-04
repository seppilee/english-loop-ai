import postgres from 'postgres';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';

const cookieName = 'english_loop_device';
const maxBytes = 2_000_000;
const inviteMs = 5 * 60 * 1000;
let database: ReturnType<typeof postgres> | undefined;

function getDatabase(url: string) {
  database ??= postgres(url, { prepare: false, max: 2, connect_timeout: 10 });
  return database;
}

function normalize(value: string) {
  return value.replace(/[\s-]/g, '').toUpperCase();
}

function settings() {
  const { DATABASE_URL: url, GUARDIAN_SYNC_CODE: code, GUARDIAN_SYNC_SUBJECT: subject } = process.env;
  // 12자리 이상(대시·공백 제외)이고 단순 반복이 아닌 코드만 허용한다.
  const plain = normalize(code ?? '');
  return url && code && /^[A-Z0-9]{12,64}$/.test(plain) && new Set(plain).size >= 6 && subject ? { url, code, subject } : null;
}

// 어떤 설정이 잘못됐는지만 알려 준다. 값은 내보내지 않는다.
function problems() {
  const found = ['DATABASE_URL', 'GUARDIAN_SYNC_SUBJECT', 'GUARDIAN_SYNC_CODE']
    .filter(name => !process.env[name]).map(name => `${name} 없음`);
  const plain = normalize(process.env.GUARDIAN_SYNC_CODE ?? '');
  if (plain && !/^[A-Z0-9]{12,64}$/.test(plain)) found.push('GUARDIAN_SYNC_CODE 형식 오류: 영문·숫자 12~64자');
  else if (plain && new Set(plain).size < 6) found.push('GUARDIAN_SYNC_CODE 형식 오류: 서로 다른 문자 6가지 이상');
  return found;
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

// QR에 담는 임시 연결권. 영구 연결 코드는 들어가지 않는다.
function signInvite(config: NonNullable<ReturnType<typeof settings>>, expires: number) {
  const key = JSON.stringify([config.subject, config.code]);
  return `${expires}.${createHmac('sha256', key).update(`pair:${expires}`).digest('hex')}`;
}

function validInvite(config: NonNullable<ReturnType<typeof settings>>, token: string) {
  const expires = Number(token.split('.')[0]);
  const left = expires - Date.now();
  return Number.isSafeInteger(expires) && left > 0 && left <= inviteMs && matches(token, signInvite(config, expires));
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

function remember(response: NextResponse, config: NonNullable<ReturnType<typeof settings>>) {
  response.cookies.set(cookieName, sessionToken(config), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 30 * 24 * 60 * 60,
  });
  return response;
}

export async function GET(request: NextRequest) {
  const config = settings();
  if (!config) return reply({ available: false, problems: problems() });
  if (!authorized(request, config)) return reply({ available: true, connected: false });
  try {
    const sql = getDatabase(config.url);
    const [row] = await sql`
      SELECT revision, state FROM english_loop.guardian_device_snapshots s
      JOIN english_loop.families f ON f.id = s.family_id
      WHERE f.guardian_subject = ${config.subject}
    `;
    // 사용 중인 기기는 만료일을 다시 30일로 늘린다.
    return remember(reply({ available: true, connected: true, revision: row?.revision ?? 0, state: row?.state ?? null }), config);
  } catch {
    return reply({ error: '동기화 기록을 불러오지 못했어요.' }, 503);
  }
}

export async function POST(request: NextRequest) {
  const config = settings();
  if (!config) return reply({ error: '동기화가 설정되지 않았어요.' }, 503);
  if (!sameOrigin(request)) return reply({}, 403);
  const body = await request.json().catch(() => null);
  if (body?.invite === true) {
    if (!authorized(request, config)) return reply({ error: '먼저 이 기기를 연결해 주세요.' }, 401);
    const expires = Date.now() + inviteMs;
    return reply({ token: signInvite(config, expires), expires });
  }
  if (typeof body?.pair === 'string') {
    if (!validInvite(config, body.pair)) return reply({ error: 'QR이 만료됐어요. 보호자 기기에서 새로 만들어 주세요.' }, 401);
  } else if (typeof body?.code !== 'string' || !matches(normalize(body.code), normalize(config.code))) {
    await new Promise(resolve => setTimeout(resolve, 1_000));
    return reply({ error: '보호자 연결 코드를 확인해 주세요.' }, 401);
  }

  try {
    const sql = getDatabase(config.url);
    await sql`INSERT INTO english_loop.families (guardian_subject) VALUES (${config.subject})
      ON CONFLICT (guardian_subject) DO NOTHING`;
    return remember(reply({ connected: true }), config);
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
    const json = sql.json(state);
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
