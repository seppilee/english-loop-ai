'use client';
import { useEffect, useRef, useState } from 'react';
import { MAX_QUESTION, MAX_TURNS, type TutorMessage } from '@/lib/tutor';

const quick = ['왜 이렇게 고쳤어요?', '더 자연스러운 표현도 알려 주세요.', '비슷한 상황을 하나 주면 영작해 볼게요.'];

/** 대화는 화면에만 두고 저장하지 않는다. */
export function AiTutor({ course, day, sentence, corrected }: { course: string; day: number; sentence: string; corrected: string }) {
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const left = MAX_TURNS - messages.length / 2;

  async function ask(question: string) {
    const content = question.trim();
    if (!content || request.current || left <= 0) return;
    const controller = new AbortController();
    request.current = controller;
    const next: TutorMessage[] = [...messages, { role: 'user', content }];
    setWorking(true);
    setError('');
    try {
      const response = await fetch('/api/tutor', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course, day, sentence, corrected, messages: next }),
      });
      const data = await response.json() as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        setError(data.error || '답변을 받지 못했어요. 다시 시도해 주세요.');
        return;
      }
      setMessages([...next, { role: 'assistant', content: data.reply }]);
      setDraft('');
    } catch {
      if (!controller.signal.aborted) setError('연결을 확인하고 다시 시도해 주세요.');
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setWorking(false);
    }
  }

  return <section className="panel course-summary" aria-label="AI 튜터">
    <strong>AI 튜터에게 이어서 물어보기</strong>
    <p>궁금한 점을 묻거나 영어로 다시 써 보세요. 대화는 저장하지 않으며, AI 답변은 틀릴 수 있어요.</p>
    {messages.map((message, index) => <p key={index} style={{ whiteSpace: 'pre-wrap' }}>
      <b>{message.role === 'user' ? '나' : '튜터'}</b> {message.content}
    </p>)}
    {left > 0 ? <form onSubmit={event => { event.preventDefault(); void ask(draft); }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        {quick.map(item => <button key={item} type="button" className="secondary" disabled={working} onClick={() => void ask(item)}>{item}</button>)}
      </div>
      <textarea className="writing-input" aria-label="AI 튜터에게 질문" maxLength={MAX_QUESTION} value={draft} readOnly={working} onChange={event => setDraft(event.target.value)} />
      <button type="submit" className="primary" style={{ marginTop: 10 }} disabled={working || !draft.trim()}>{working ? '답변을 기다리는 중…' : `보내기 (${left}번 남음)`}</button>
    </form> : <p role="status">이 문장에 대한 질문을 모두 사용했어요.</p>}
    {error ? <p className="message error" role="alert">{error}</p> : null}
  </section>;
}
