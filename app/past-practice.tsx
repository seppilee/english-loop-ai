'use client';

import { useState } from 'react';
import { lessonFor, normalizeSentence } from '@/lib/lesson';
import { CATCH_UP_DAYS, practiceMode, recentPracticeDates } from '@/lib/practice-window';
import { canRequestCorrection, qualifiesForWriting } from '@/lib/study-rewards';

type Correction = { corrected: string; natural: string; korean: string; explanation: string };
type Saved = { writing: string; correction?: Correction; writingAward?: boolean };
type Props = {
  today: string;
  records: Record<string, Saved>;
  onSave: (date: string, draft: string, correction: Correction) => Promise<boolean>;
};

export function PastPractice({ today, records, onSave }: Props) {
  const [selected, setSelected] = useState('');
  const dates = [...new Set([
    ...recentPracticeDates(today).slice(1),
    ...Object.keys(records).filter(date => date < today && records[date].correction && practiceMode(today, date, true) !== 'unavailable')
  ])].sort().reverse();
  return <details className="panel course-recall">
    <summary>지난 학습 · 밀린 학습 이어서 하기</summary>
    <p>오늘 학습과 별도로 열 수 있어요. 오늘 포함 최근 {CATCH_UP_DAYS}일 안에 못 한 영작만 조건 충족 시 500원이 적립돼요. 복습은 적립금이 없어요.</p>
    <label className="pack-unit">학습 날짜
      <select value={selected} onChange={event => setSelected(event.target.value)}>
        <option value="">날짜 선택</option>
        {dates.map(date => <option key={date} value={date}>{date} · {lessonFor(date).word} · {records[date]?.correction || records[date]?.writingAward ? '복습' : '밀린 학습'}</option>)}
      </select>
    </label>
    {dates.includes(selected) ? <PastDay key={selected} today={today} date={selected} saved={records[selected]} onSave={onSave} /> : null}
  </details>;
}

function PastDay({ today, date, saved, onSave }: { today: string; date: string; saved?: Saved; onSave: Props['onSave'] }) {
  const [draft, setDraft] = useState('');
  const [feedback, setFeedback] = useState<Correction>();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [matched, setMatched] = useState<boolean>();
  const lesson = lessonFor(date);
  const review = practiceMode(today, date, Boolean(saved?.correction || saved?.writingAward)) === 'review';
  async function check() {
    if (pending || !canRequestCorrection(draft)) return;
    if (review && saved?.correction) {
      setMatched(normalizeSentence(draft) === normalizeSentence(saved.correction.corrected));
      return;
    }
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/correct', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({word:lesson.word,sentence:draft}) });
      const data = await response.json();
      if (!response.ok || typeof data.corrected !== 'string') throw new Error();
      if (!review && !(await onSave(date, draft.trim(), data))) {
        setError('이번 답은 저장하지 않았어요. 기록 또는 적립 가능 기간을 확인해 주세요.');
      }
      setFeedback(data);
    } catch {
      setError('교정을 받지 못했어요. 잠시 뒤 다시 시도해 주세요.');
    } finally {
      setPending(false);
    }
  }
  return <div className="course-recall-body">
    <h3>{review ? '지난 문장 복습' : '밀린 학습하기'} · <span lang="en">{lesson.word}</span></h3>
    <p>{review ? saved?.correction?.korean || lesson.meaning : lesson.meaning + ' · 이 단어를 포함해 영어 5단어 이상 쓰면 500원이 한 번 적립돼요.'}</p>
    <textarea className="writing-input" lang="en" maxLength={650} aria-label="지난 학습 영작" value={draft} onChange={event => { setDraft(event.target.value); setMatched(undefined); setFeedback(undefined); }} disabled={pending}/>
    <button type="button" className="primary" disabled={pending || !canRequestCorrection(draft)} onClick={() => void check()}>{pending ? '교정 중…' : review && saved?.correction ? '기준 문장과 비교' : 'AI 교정받기'}</button>
    {matched !== undefined ? <p role="status">{matched ? '기준 문장과 같아요.' : '기준 문장과 달라요. 아래 문장을 열어 비교해 보세요.'}</p> : null}
    {feedback ? <p role="status"><strong lang="en">{feedback.corrected}</strong> {feedback.explanation}</p> : null}
    {error ? <p role="alert">{error}</p> : null}
    {saved?.correction ? <details><summary>기존에 쓴 문장과 교정문 보기</summary><p lang="en">{saved.writing}</p><p lang="en">{saved.correction.corrected}</p></details> : null}
    <details><summary>예문 다시 보기</summary><ul>{lesson.examples.map(example => <li key={example.english}><span lang="en">{example.english}</span> · {example.korean}</li>)}</ul></details>
    {!review && draft && !qualifiesForWriting(draft,lesson.word) ? <p>교정은 받을 수 있지만 이 문장은 아직 적립 조건을 충족하지 않았어요.</p> : null}
  </div>;
}
