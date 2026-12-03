import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { findCourseLesson, isCourseId } from '@/lib/course-learning';
import audioIndex from '@/assets/course-audio/index.json';

export const runtime = 'nodejs';

const clips: Record<'exam' | 'business' | 'month', Record<string, number[]>> = audioIndex;

type Span = { start: number; end: number };

function mediaRange(value: string, length: number): Span | undefined {
  const match = /^bytes=(\d*)-(\d*)$/.exec(value);
  if (!match || (!match[1] && !match[2])) return undefined;

  const suffix = !match[1];
  const start = suffix ? Math.max(0, length - Number(match[2])) : Number(match[1]);
  const end = suffix || !match[2] ? length - 1 : Math.min(length - 1, Number(match[2]));
  return start < length && start <= end ? { start, end } : undefined;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const course = params.get('course');
  const day = Number(params.get('day'));
  if (!isCourseId(course)) return new Response(null, { status: 404 });

  const lesson = findCourseLesson(course, day);
  if (!lesson || params.get('word') !== lesson.word) return new Response(null, { status: 404 });
  const bank = (['month','exam','business'] as const).find(name => Object.hasOwn(clips[name], lesson.word));
  if (!bank) return new Response(null, { status: 404 });

  const [group, offset, length] = clips[bank][lesson.word];
  const requestRange = request.headers.get('range');
  const range = requestRange ? mediaRange(requestRange, length) : undefined;
  if (requestRange && !range) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${length}` } });
  }

  try {
    const pack = await readFile(join(process.cwd(), 'assets', 'course-audio', `${bank}-${group}.bin`));
    if (offset + length > pack.length) throw new Error('Truncated audio pack');

    const start = range?.start ?? 0;
    const end = range?.end ?? length - 1;
    const data = new Uint8Array(pack.subarray(offset + start, offset + end + 1));
    return new Response(data, {
      status: range ? 206 : 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(data.byteLength),
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=86400',
        'Vercel-CDN-Cache-Control': 'public, s-maxage=604800',
        ...(range ? { 'Content-Range': `bytes ${start}-${end}/${length}` } : {}),
      },
    });
  } catch {
    return NextResponse.json({ error: '단어 음원을 불러오지 못했어요.' }, { status: 503 });
  }
}
