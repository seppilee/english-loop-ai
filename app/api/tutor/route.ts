import { NextRequest, NextResponse } from 'next/server';
import { allowRequest } from '@/lib/rate-limit';
import { parseTutorRequest, tutorSystemPrompt } from '@/lib/tutor';

export const runtime = 'nodejs';

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest) {
  const input = parseTutorRequest(await req.json().catch(() => null));
  if (!input) return fail('질문을 확인해 주세요. (500자 이내, 한 문장당 6번까지)', 400);

  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) return fail('AI 튜터는 아직 설정 중입니다.', 503);

  const client = req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (!allowRequest(`tutor:${client}`, Date.now(), 8, 80)) return fail('질문이 많아요. 잠시 후 다시 시도해 주세요.', 429);

  const timeout = AbortSignal.timeout(18_000);
  try {
    const { course, lesson, sentence, corrected, messages } = input;
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      signal: timeout,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: 'openai/gpt-oss-20b',
        reasoning_effort: 'low',
        temperature: 0.3,
        max_completion_tokens: 900,
        messages: [
          { role: 'system', content: tutorSystemPrompt(course, lesson.word, lesson.meaning) },
          { role: 'user', content: `학습 기록 ${JSON.stringify({ mySentence: sentence, corrected })}` },
          ...messages,
        ],
      }),
    });
    if (response.status === 429) return fail('AI 사용 한도에 도달했어요. 잠시 후 다시 시도해 주세요.', 429);
    if (!response.ok) throw new Error('Groq request failed');
    const json = await response.json();
    const reply = String(json.choices?.[0]?.message?.content ?? '').trim();
    if (!reply) throw new Error('Empty reply');
    return NextResponse.json({ reply: reply.slice(0, 2000) });
  } catch {
    return timeout.aborted
      ? fail('AI 튜터 응답이 늦어지고 있어요. 다시 시도해 주세요.', 504)
      : fail('AI 튜터 연결에 문제가 있어요. 잠시 후 다시 시도해 주세요.', 502);
  }
}
