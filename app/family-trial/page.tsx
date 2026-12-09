'use client';

import { useEffect, useState } from 'react';
import { WordCard } from '../word-card';
import { monthWords } from '@/lib/month-words';

const course = monthWords.middle2.trim().split(/\n+/).map((line, i) => {
  const [word, meaning] = line.split('|');
  return { word, meaning, courseDay: i + 1 };
});
const firstIndex = course.findIndex(item => item.word === 'improve');
const lessons = [...course.slice(firstIndex), ...course.slice(0, firstIndex)];
const reviewKey = 'english-loop:family-trial:next-review:v1';
const progressKey = 'english-loop:family-trial:daily-progress:v1';
const dayMs = 86_400_000;
const koreaDay = (now = Date.now()) => new Date(now + 9 * 3_600_000).toISOString().slice(0, 10);

function wordForms(word: string) {
  const root = word.endsWith('e') ? word.slice(0, -1) : word;
  const plural = /(s|sh|ch|x|z)$/.test(word) ? word + 'es' : word + 's';
  const irregular = word === 'feel' ? ['felt'] : word === 'learn' ? ['learnt'] : [];
  return new RegExp('\\b(?:' + [word, plural, root + 'ed', root + 'ing', ...irregular].join('|') + ')\\b', 'gi');
}
const usesWord = (sentence: string, word: string) => wordForms(word).test(sentence);
const answerFor = (text: string, word: string) => text.trim().toLowerCase() === word;
const maskedSentence = (text: string, word: string) => text.replace(wordForms(word), '_____');
const safeExample = (text: string) => !/@|https?:\/\/|\d{3}[- .]?\d{3,4}[- .]?\d{4}/i.test(text);
type Review = { sentence: string; word: string; due: string; expires: string };
type Progress = { index: number; completedOn: string };
const isDay = (day: unknown): day is string => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day);

function readProgress(): Progress | null {
  const raw = window.localStorage.getItem(progressKey);
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Progress | null;
    return p && Number.isInteger(p.index) && p.index >= 0 && p.index < lessons.length && isDay(p.completedOn) ? p : null;
  } catch { return null; }
}

function indexFor(progress: Progress | null, today: string) {
  if (!progress) return 0;
  return Math.min(progress.index + Number(progress.completedOn < today), lessons.length - 1);
}

function readReview(): Review | null {
  const stored = window.localStorage.getItem(reviewKey);
  if (!stored) return null;
  let review: Review | null;
  try { review = JSON.parse(stored) as Review | null; } catch { review = null; }
  const word = review?.word ?? 'improve';
  if (!review || !lessons.some(item => item.word === word) || typeof review.sentence !== 'string' || review.sentence.length > 240 ||
      !usesWord(review.sentence, word) || !safeExample(review.sentence) ||
      typeof review.due !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(review.due) ||
      typeof review.expires !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(review.expires) ||
      review.expires <= koreaDay()) {
    window.localStorage.removeItem(reviewKey);
    return null;
  }
  return { ...review, word };
}

type Feedback = { corrected: { english: string; korean: string }; explanation: string };
function localTips(sentence: string) {
  const tips: string[] = [];
  if (/^\s*[a-z]/.test(sentence)) tips.push('문장 첫 글자를 대문자로 써 봐요.');
  if (!/[.!?]$/.test(sentence.trim())) tips.push('문장 끝에 마침표나 물음표를 붙여 봐요.');
  if (/\b(?:want|need|hope|plan)s?\s+improve\b/i.test(sentence)) tips.push('want, need, hope, plan 뒤에서 동작을 잇는 자리라면 to improve 형태를 확인해 봐요.');
  if (/\b(?:can|will|should|must)\s+improv(?:es|ed|ing)\b/i.test(sentence)) tips.push('can, will, should, must 바로 뒤에는 동사 원형 improve를 써요.');
  if (!tips.length) tips.push('단어, 첫 글자, 끝 문장부호는 확인했어요. 문법 전체를 검사한 것은 아니에요.');
  return tips;
}
export default function FamilyTrialPage() {
  const [step, setStep] = useState(0);
  const [sentence, setSentence] = useState('');
  const [recall, setRecall] = useState('');
  const [hint, setHint] = useState(false);
  const [note, setNote] = useState('');
  const [done, setDone] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [adult, setAdult] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [aiError, setAiError] = useState('');
  const [today, setToday] = useState('');
  const [progress, setProgress] = useState<Progress | null>(null);
  const todayIndex = indexFor(progress, today);
  const lesson = lessons[todayIndex];
  const lessonDone = Boolean(progress && (progress.completedOn === today || progress.index === lessons.length - 1));
  const reviewLesson = (word: string) => lessons.find(item => item.word === word) ?? lessons[0];
  const [review, setReview] = useState<Review | null>(null);
  const [reviewAnswer, setReviewAnswer] = useState('');
  const [reviewDone, setReviewDone] = useState(false);
  const [reviewHidden, setReviewHidden] = useState(false);
  const [reviewNote, setReviewNote] = useState('');
  const due = step === 0 && review && !reviewHidden && Boolean(today) && review.due <= today;

  useEffect(() => {
    function refresh() {
      setToday(koreaDay());
      try { setReview(readReview()); setProgress(readProgress()); } catch { /* Storage can be unavailable in private contexts. */ }
    }
    refresh();
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, []);

  function saveReview() {
    const original = sentence.trim();
    if (!usesWord(original, lesson.word) || !safeExample(original)) {
      setReviewNote('이메일, 연락처, 링크가 없는 예문만 저장해 주세요.');
      return;
    }
    const now = Date.now();
    const card = { sentence: original, word: lesson.word, due: koreaDay(now + dayMs), expires: koreaDay(now + 7 * dayMs) };
    try {
      window.localStorage.setItem(reviewKey, JSON.stringify(card));
      setReview(card);
      setReviewDone(false);
      setReviewHidden(false);
      setReviewAnswer('');
      setReviewNote('저장했어요. 내일 이 브라우저에서 다시 열면 빈칸 복습이 나와요.');
    } catch { setReviewNote('이 브라우저에서는 저장할 수 없어요. 오늘 연습은 계속할 수 있어요.'); }
  }

  function clearReview() {
    try {
      window.localStorage.removeItem(reviewKey);
      setReview(null);
      setReviewAnswer('');
      setReviewDone(false);
      setReviewHidden(false);
      setReviewNote('복습 문장을 지웠어요.');
    } catch { setReviewNote('저장한 문장을 지우지 못했어요. 브라우저의 사이트 데이터 설정에서 지울 수 있어요.'); }
  }
  function speakWord() {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(lesson.word);
    utterance.lang = 'en-US';
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }
  async function correct() {
    if (!adult || waiting) return;
    if (/@|https?:\/\/|\d{3}[- .]?\d{3,4}[- .]?\d{4}/i.test(sentence)) {
      setAiError('이메일, 링크, 전화번호를 지우고 다시 시도해 주세요.');
      return;
    }
    setWaiting(true);
    setAiError('');
    setFeedback(null);
    try {
      const response = await fetch('/api/correct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word: lesson.word, sentence: sentence.trim(), course: 'middle2', day: lesson.courseDay }),
        signal: AbortSignal.timeout(20000),
      });
      const data = await response.json();
      if (data?.code === 'AI_NOT_CONFIGURED') {setAiError('이 미리보기에는 Groq 교정 설정이 아직 없어요. 아래 기본 점검은 쓸 수 있어요.'); return;}
      if (!response.ok || typeof data?.corrected?.english !== 'string' || typeof data?.corrected?.korean !== 'string' || typeof data?.explanation !== 'string') {
        setAiError('교정을 불러오지 못했어요. 문장은 그대로 있고, 복습으로 넘어갈 수 있어요.');
        return;
      }
      setFeedback(data as Feedback);
    } catch {
      setAiError('교정 연결이 늦어지고 있어요. 다시 시도하거나 복습으로 넘어갈 수 있어요.');
    } finally { setWaiting(false); }
  }
  function advance() {
    setNote('');
    setHint(false);
    setStep(n => n + 1);
  }
  function checkWriting() {
    if (!usesWord(sentence, lesson.word)) {
      setNote(`오늘 단어 ${lesson.word}를 넣어 한 문장을 써 보세요.`);
      return;
    }
    if ((sentence.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) ?? []).length < 3) {
      setNote('무엇을 향상시키고 싶은지 넣어 영어 단어 세 개 이상으로 써 보세요.');
      return;
    }
    advance();
  }
  function checkRecall() {
    if (!answerFor(recall, lesson.word)) { setNote('아직 아니에요. 아래 힌트를 눌러 다시 생각해 보세요.'); return; }
    setNote('');
    setDone(true);
    const completed = { index: todayIndex, completedOn: koreaDay() };
    setProgress(completed);
    try { window.localStorage.setItem(progressKey, JSON.stringify(completed)); }
    catch { setNote('이 브라우저에서는 학습 진행을 저장할 수 없어요.'); }
  }

  return (
    <main className="min-h-screen bg-[#f4f6ef] px-4 py-8 text-[#182620] sm:py-14">
      <div className="mx-auto max-w-xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <a href="/" className="font-bold tracking-tight underline-offset-4 hover:underline">English Loop</a>
          <span className="rounded-full bg-[#e2edd7] px-3 py-1 text-sm font-medium">중2 겨울방학 · 하루 한 단어</span>
        </header>
        <section className="rounded-3xl border border-[#d9e4d6] bg-white p-5 shadow-sm sm:p-8" aria-labelledby="trial-title">
          {due && review ? <>
            <p className="mb-2 text-sm font-semibold text-[#205e45]">저장한 문장 · 다시 기억하기</p>
            <h1 id="trial-title" className="text-3xl font-bold tracking-tight">내가 쓴 문장으로 복습해요</h1>
            <p className="mt-3">{reviewDone ? '밑줄 자리에 들어갈 단어와 내가 쓴 문장을 확인했어요.' : '내가 쓴 문장에서 오늘 다시 떠올릴 단어를 가렸어요. 단어의 기본형을 써 보세요.'}</p>
            <p lang="en" className="mt-4 break-words rounded-xl bg-[#eef4eb] p-3 text-xl font-semibold">{reviewDone ? review.sentence : maskedSentence(review.sentence, review.word)}</p>
            {!reviewDone && <form className="mt-4" onSubmit={e => {
              e.preventDefault();
              if (answerFor(reviewAnswer, review.word)) { setReviewDone(true); setReviewNote(''); }
              else setReviewNote('아직 아니에요. 문장 뜻을 생각하면서 한 번 더 써 보세요.');
            }}>
              <label htmlFor="saved-word" className="block font-semibold">기억나는 영어 단어</label>
              <input id="saved-word" value={reviewAnswer} onChange={e => {setReviewAnswer(e.target.value); setReviewNote('');}} maxLength={30} lang="en" autoComplete="off" autoCapitalize="none" spellCheck={false} className="mt-2 w-full rounded-xl border border-[#bdcfbe] p-3" />
              <button type="submit" disabled={!reviewAnswer.trim()} className="mt-3 min-h-12 rounded-xl bg-[#206548] px-4 py-2 font-semibold text-white disabled:opacity-50">정답 확인</button>
              <button type="button" onClick={() => {setReviewDone(true);setReviewNote('');}} className="ml-2 min-h-12 px-2 underline">정답 보기</button>
            </form>}
            {reviewDone && <p className="mt-3">정답: <strong lang="en">{review.word}</strong> · {reviewLesson(review.word).meaning}</p>}
            <button type="button" onClick={() => {setReviewHidden(true);setReviewNote('');}} className="mt-4 min-h-12 rounded-xl border border-[#bdcfbe] px-4 py-2">{reviewDone ? (lessonDone ? '오늘 학습 확인' : '오늘 단어 보기') : '나중에 복습하기'}</button>
          </> : <>
          <div className="mb-5 flex gap-2" aria-label={`${step + 1}단계, 전체 4단계`}>
            {[0,1,2,3].map(n => <div key={n} className={`h-2 flex-1 rounded-full ${n <= step ? 'bg-[#206548]' : 'bg-[#e6eee3]'}`} />)}
          </div>
          <p className="mb-2 text-sm font-semibold text-[#205e45]">{['1 / 4 · 오늘의 단어','2 / 4 · 나의 영작','3 / 4 · 교정 보기','4 / 4 · 안 보고 기억하기'][step]}</p>
          {step === 0 && <>
            <h1 id="trial-title" className="text-3xl font-bold tracking-tight">{lessonDone ? (todayIndex === lessons.length - 1 ? '24개 단어를 다 마쳤어요!' : '오늘 단어는 끝!') : '오늘 단어 하나'}</h1>
            <div className="mt-4"><WordCard word={lesson.word} meaning={lesson.meaning} tag={`${todayIndex + 1}번째 단어 / ${lessons.length}`} onPlay={speakWord} /></div>
            <p className="mt-4 leading-relaxed">{lessonDone ? (todayIndex === lessons.length - 1 ? '저장한 문장으로 복습을 이어갈 수 있어요.' : '내일은 이 브라우저에서 다음 단어가 열려요.') : '뜻을 보고, 이 단어로 네 이야기를 한 문장 써 봐요.'}</p>
            {!lessonDone && lesson.word === 'improve' && <p className="mt-3 text-sm" lang="en">예시: I want to improve my English.</p>}
          </>}
          {step === 1 && <>
            <h1 id="trial-title" className="text-3xl font-bold tracking-tight">내 문장을 한 줄 써요</h1>
            <p className="mt-3"><strong lang="en">{lesson.word}</strong>를 넣어, 네가 네 이야기 한 줄을 영어로 써 보세요.</p>
            <label htmlFor="family-sentence" className="mt-5 block font-semibold">내 영어 문장</label>
            <textarea id="family-sentence" value={sentence} onChange={e => {setSentence(e.target.value); setNote('');}} maxLength={240} lang="en" rows={4} inputMode="text" autoComplete="off" autoCapitalize="sentences" placeholder={`오늘 단어: ${lesson.word}`}
              className="mt-2 min-h-32 w-full resize-y rounded-xl border border-[#bdcfbe] p-3 text-lg leading-relaxed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#206548]" />
            <p className="mt-2 text-sm text-[#43564a]">먼저 단어를 썼는지 확인하고, 다음 화면에서 교정을 볼 수 있어요.</p>
          </>}
          {step === 2 && <>
            <h1 id="trial-title" className="text-3xl font-bold tracking-tight">내 문장 교정 보기</h1>
            <p className="mt-4 break-words rounded-xl bg-[#eef4eb] p-3 text-lg font-semibold" lang="en">{sentence}</p>
            <div className="mt-4 rounded-xl border border-[#d9e4d6] p-3">
              <p className="text-sm">내일도 이 문장으로 복습할래요? 저장은 이 브라우저에서만 돼요. 이름이나 학교는 쓰지 마세요.</p>
              <button type="button" onClick={saveReview} className="mt-2 min-h-12 rounded-xl border border-[#bdcfbe] px-4 py-2 font-semibold">내일 복습에 저장</button>
            </div>
            <button type="button" onClick={() => setShowTips(v => !v)} aria-expanded={showTips} className="mt-3 min-h-12 rounded-xl border border-[#bdcfbe] px-4 py-2 font-semibold">기본 교정 보기</button>
            {showTips && <div className="mt-2 text-sm leading-relaxed"><p className="font-semibold">기기 내 규칙 점검 · AI 아님</p><ul className="ml-5 list-disc">{localTips(sentence).map(tip => <li key={tip}>{tip}</li>)}</ul></div>}
            <details className="mt-5 rounded-xl border border-[#d9e4d6] p-3">
              <summary className="cursor-pointer font-semibold">성인 검토용 · AI로 교정받기</summary>
              <p className="mt-2 text-sm leading-relaxed">버튼을 누르면 이 문장만 기존 Groq 교정 서비스로 전송돼요. 학생은 위의 기본 교정을 써 주세요. 이름과 학교, 연락처는 쓰지 마세요.</p>
              <label className="mt-3 flex items-start gap-2 text-sm"><input type="checkbox" checked={adult} onChange={e=>setAdult(e.target.checked)} disabled={waiting} className="mt-1" /> 성인이며 개인정보 없는 예문임을 확인했어요.</label>
              <button type="button" disabled={!adult || waiting} aria-busy={waiting} onClick={correct} className="mt-3 min-h-12 rounded-xl bg-[#206548] px-4 py-2 font-semibold text-white disabled:bg-[#e3eae1] disabled:text-[#425247]">{waiting ? '교정 중…' : 'AI로 교정받기'}</button>
              {aiError && <p role="status" className="mt-3 text-sm">{aiError}</p>}
              {feedback && <div role="status" className="mt-4 break-words rounded-xl bg-[#eef4eb] p-3"><p className="font-semibold">AI 교정 결과</p><p className="mt-1 text-lg" lang="en">{feedback.corrected.english}</p><p className="mt-1">{feedback.corrected.korean}</p><p className="mt-2 text-sm">{feedback.explanation}</p></div>}
            </details>
          </>}
          {step === 3 && <>
            <h1 id="trial-title" className="text-3xl font-bold tracking-tight">{done ? '오늘 단어를 기억했어요!' : '영어 단어를 기억해요'}</h1>
            {done ? <><p className="mt-4 leading-relaxed">내일은 이 브라우저에서 다음 단어를 만나요.</p>
              <p className="mt-4 break-words text-xl font-semibold" lang="en">{sentence}</p></> :
              <><p className="mt-3">내가 쓴 문장의 빈칸에 들어갈 영어 단어를 떠올려 봐요. 기본형으로 써 보세요.</p>
              <p className="mt-3 break-words rounded-xl bg-[#eef4eb] p-3 text-lg font-semibold" lang="en">{maskedSentence(sentence, lesson.word)}</p>
              <label htmlFor="family-word" className="mt-5 block font-semibold">기억나는 영어 단어</label>
              <input id="family-word" value={recall} onChange={e => {setRecall(e.target.value); setNote('');}} maxLength={30} autoComplete="off" autoCapitalize="none" spellCheck={false} lang="en"
               className="mt-2 w-full rounded-xl border border-[#bdcfbe] p-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#206548]" />
              <button type="button" onClick={() => setHint(v => !v)} aria-expanded={hint} className="mt-3 min-h-12 rounded-xl border border-[#bdcfbe] px-4 py-2 font-semibold">{hint ? '힌트 가리기' : '힌트 보기'}</button>
              {hint && <p className="mt-2">뜻: {lesson.meaning} · 첫 글자: <strong lang="en">{lesson.word[0]}</strong></p>}
              <details className="mt-5 rounded-xl border border-[#d9e4d6] p-3"><summary className="cursor-pointer font-semibold">내가 쓴 첫 문장 보기</summary><p className="mt-2 break-words" lang="en">{sentence}</p></details></>}
          </>}
          {note && <p className="mt-3 text-sm font-semibold text-[#315745]" role="status">{note}</p>}
          <div className="mt-7 flex flex-wrap gap-3">
            {!done && !(step === 0 && (!today || lessonDone)) && <button type="button" disabled={waiting || (step === 1 && !sentence.trim()) || (step === 3 && !recall.trim())}
              onClick={step === 1 ? checkWriting : step === 3 ? checkRecall : advance}
              className="min-h-12 rounded-xl bg-[#206548] px-5 py-2 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#206548] disabled:bg-[#e3eae1] disabled:text-[#425247]">
              {['단어로 영작하기','내 문장 교정 보기','한 번 더 기억하기','정답 확인'][step]}
            </button>}
            {done && <a href="/" className="inline-flex min-h-12 items-center rounded-xl bg-[#206548] px-5 py-2 font-semibold text-white">English Loop 둘러보기</a>}
            {step > 0 && <button type="button" disabled={waiting} onClick={() => {setHint(false); setNote(''); setRecall(''); setAdult(false); setFeedback(null); setAiError(''); setShowTips(false); if(done){setDone(false);setSentence('');setStep(0);}else{setStep(n => n - 1);}}}
              className="min-h-12 rounded-xl border border-[#bdcfbe] px-4 py-2 font-semibold">{done ? '처음부터' : '뒤로'}</button>}
          </div>
          </>}
          {reviewNote && <p className="mt-3 text-sm font-semibold text-[#315745]" role="status">{reviewNote}</p>}
          {review && <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            {!due && <span>{review.due}부터 이 브라우저에서 복습할 수 있어요.</span>}
            <button type="button" onClick={clearReview} className="min-h-10 underline">저장한 복습 문장 지우기</button>
          </div>}
        </section>
        <p className="mt-4 text-sm leading-relaxed text-[#43564a]">학생 문장은 외부로 보내지 않아요. 오늘 학습 진행은 이 브라우저에 남아요. 복습에 저장한 문장 한 개는 7일 뒤 다시 열 때 지워져요.</p>
      </div>
    </main>
  );
}
