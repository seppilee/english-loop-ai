import { NextRequest, NextResponse } from 'next/server';
import { findCourseLesson, isCourseId } from '@/lib/course-learning';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const course = params.get('course');
  const day = Number(params.get('day'));
  const lesson = isCourseId(course) ? findCourseLesson(course, day) : undefined;
  if (!lesson || params.get('word') !== lesson.word) {
    return NextResponse.json({ error: '이 학습 단어의 음원을 찾을 수 없어요.' }, { status: 404 });
  }

  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) return NextResponse.json({ error: '단어 음성을 준비 중이에요.' }, { status: 503 });

  try {
    const audio = await fetch('https://api.groq.com/openai/v1/audio/speech', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'canopylabs/orpheus-v1-english',
        voice: 'hannah',
        input: `${lesson.word}.`,
        response_format: 'wav',
      }),
      signal: AbortSignal.timeout(12_000),
    });
    if (audio.status === 429) {
      return NextResponse.json({ error: '음성 사용 한도에 도달했어요. 잠시 후 다시 들어 보세요.' }, { status: 429 });
    }
    if (!audio.ok) throw new Error('Speech provider request failed');
    const bytes = await audio.arrayBuffer();
    const header = new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 12));
    if (header.length < 12 || String.fromCharCode(...header.slice(0, 4)) !== 'RIFF'
      || String.fromCharCode(...header.slice(8, 12)) !== 'WAVE') throw new Error('Invalid speech audio');

    return new Response(bytes, {
      headers: {
        'Content-Type': 'audio/wav',
        'Cache-Control': 'public, max-age=86400',
        'Vercel-CDN-Cache-Control': 'public, s-maxage=604800',
      },
    });
  } catch {
    return NextResponse.json({ error: '음원을 불러오지 못했어요. 잠시 후 다시 들어 보세요.' }, { status: 502 });
  }
}
