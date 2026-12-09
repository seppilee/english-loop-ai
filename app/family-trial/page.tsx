'use client';

import { useEffect, useRef, useState } from 'react';
import { WordCard } from '../word-card';
import { monthWords } from '@/lib/month-words';
import { clipUrl } from '@/lib/audio-clips';
import { compareSentences, type SentencePart } from '@/lib/sentence-diff';

const course = monthWords.middle2.trim().split(/\n+/).map((line, i) => {
  const [word, meaning] = line.split('|');
  return { word, meaning, courseDay: i + 1 };
});
// Fixed examples for the family trial. The two improve examples come from the original trial.
const sentenceRows = `
experience|I had a great experience at camp.|캠프에서 좋은 경험을 했어요.|She has experience with younger children.|그녀는 어린아이들을 돌본 경험이 있어요.
promise|I promise to call you tonight.|오늘 밤에 전화하겠다고 약속해요.|Please keep your promise.|약속을 지켜 주세요.
invite|I want to invite my friend to dinner.|친구를 저녁 식사에 초대하고 싶어요.|Did you invite Mina to the party?|미나를 파티에 초대했나요?
journey|Our journey took three hours.|우리의 여행은 세 시간이 걸렸어요.|I wrote about the journey in my diary.|일기에 그 여행 이야기를 썼어요.
decide|We need to decide where to eat.|우리는 어디서 먹을지 정해야 해요.|I decided to walk home.|집까지 걸어가기로 했어요.
prepare|I prepare my bag before bed.|자기 전에 가방을 챙겨요.|We prepared a snack for the trip.|여행에 가져갈 간식을 준비했어요.
improve|I want to improve my English.|영어 실력을 높이고 싶어요.|Reading helps me improve my vocabulary.|읽기를 하면 어휘력이 늘어요.
health|Sleep is good for your health.|잠은 건강에 좋아요.|I walk every day for my health.|건강을 위해 매일 걸어요.
exercise|I exercise after school.|방과 후에 운동해요.|Swimming is good exercise.|수영은 좋은 운동이에요.
feel|I feel better after a short walk.|잠깐 걸으면 기분이 나아져요.|I felt nervous before the game.|경기 전에 긴장했어요.
explain|Can you explain the rules to me?|규칙을 설명해 줄 수 있나요?|She explained why she was late.|그녀는 왜 늦었는지 설명했어요.
plan|We plan to visit the library.|도서관에 갈 계획이에요.|That sounds like a good plan.|좋은 계획 같아요.
learn|I want to learn a new song.|새 노래를 배우고 싶어요.|We learned how to make bread.|우리는 빵 만드는 법을 배웠어요.
volunteer|I volunteer at the library on Saturdays.|토요일마다 도서관에서 봉사해요.|A volunteer helped us find our seats.|자원봉사자가 우리가 자리를 찾도록 도와줬어요.
protect|A helmet can protect your head.|헬멧은 머리를 보호할 수 있어요.|We can protect birds by keeping the park clean.|공원을 깨끗하게 해서 새를 보호할 수 있어요.
reuse|I reuse this bottle every day.|이 병을 매일 다시 써요.|We can reuse the old boxes.|오래된 상자를 다시 쓸 수 있어요.
collect|I collect postcards from different cities.|여러 도시의 엽서를 모아요.|We collected leaves for our science class.|과학 수업에 쓸 나뭇잎을 모았어요.
share|Can we share this umbrella?|이 우산을 같이 써도 될까요?|I shared my lunch with a friend.|친구와 점심을 나눠 먹었어요.
different|We have different ideas about the game.|그 게임에 대해 우리는 생각이 달라요.|This soup tastes different today.|오늘은 이 국의 맛이 달라요.
similar|These two bags look similar.|이 가방 두 개는 비슷해 보여요.|My idea is similar to yours.|내 생각은 네 생각과 비슷해요.
careful|Be careful on the wet floor.|젖은 바닥에서 조심하세요.|He was careful not to wake the baby.|그는 아기가 깨지 않도록 조심했어요.
surprise|We planned a surprise for our teacher.|선생님을 위한 깜짝 선물을 준비했어요.|The good news surprised me.|좋은 소식에 깜짝 놀랐어요.
challenge|Finishing this puzzle was a challenge.|이 퍼즐을 완성하는 건 쉽지 않았어요.|I like a challenge that makes me think.|생각하게 만드는 도전을 좋아해요.
remember|Remember to bring your notebook.|공책 가져오는 걸 잊지 마세요.|I remember my first day at school.|학교에 처음 간 날이 기억나요.`.trim().split(/\n+/);
const examplePairs: Record<string, readonly { english: string; korean: string }[]> = Object.fromEntries(sentenceRows.map(line => {
  const [word, first, firstKo, second, secondKo] = line.split('|');
  return [word, [{ english: first, korean: firstKo }, { english: second, korean: secondKo }] as const] as const;
}));
const firstIndex = course.findIndex(item => item.word === 'improve');
const lessons = [...course.slice(firstIndex), ...course.slice(0, firstIndex)];
const reviewKey = 'english-loop:family-trial:next-review:v2';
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
type Review = { sentence: string; word: string; due: string; expires: string; source: 'correction' | 'example' };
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

function writingHints(text: string, word: string) {
  const count = (text.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) ?? []).length;
  return { count, short: count > 0 && count < 3, missing: text.trim().length > 0 && !usesWord(text, word) };
}

function hasSentenceContext(text: string, word: string) {
  return /[A-Za-z]/.test(maskedSentence(text, word));
}

function readReview(): Review | null {
  const stored = window.localStorage.getItem(reviewKey);
  if (!stored) return null;
  let review: Review | null;
  try { review = JSON.parse(stored) as Review | null; } catch { review = null; }
  const word = review?.word ?? '';
  if (!review || (review.source !== 'correction' && review.source !== 'example') || !lessons.some(item => item.word === word) || typeof review.sentence !== 'string' || review.sentence.length > 240 ||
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
function CorrectionWords({ parts, original }: { parts: SentencePart[]; original: boolean }) {
  return <span lang="en">{parts.map((part, i) => part.changed
    ? <mark key={i} className={original
      ? 'rounded bg-[#fee2e2] px-0.5 text-[#991b1b] underline decoration-2 underline-offset-2'
      : 'rounded bg-[#dcfce7] px-0.5 text-[#14532d] underline decoration-2 underline-offset-2'}>{part.text}</mark>
    : <span key={i}>{part.text}</span>)}</span>;
}

function localFix(sentence: string) {
  const original = sentence.trim();
  const infinitive = /^(I\s+(?:want|need|hope|plan)\s+)(improve\b)([^.?!]*(?:[.?!])?)$/i;
  const modal = /^(I\s+(?:can|will|should|must)\s+)improv(?:es|ed|ing)\b([^.!?]*(?:[.?!])?)$/i;
  if (infinitive.test(original)) {
    return { english: original.replace(infinitive, '$1to $2$3'), reason: 'want, need, hope, plan 뒤에 이 동작을 붙일 때는 to improve로 씁니다.' };
  }
  if (modal.test(original)) {
    return { english: original.replace(modal, '$1improve$2'), reason: 'can, will, should, must 뒤에는 동사 원형 improve를 씁니다.' };
  }
  return null;
}

function localTips(sentence: string) {
  const tips: string[] = [];
  if (/\bthe\s+improve\b/i.test(sentence)) tips.push('improve는 ‘나아지다, 향상시키다’라는 동사예요. the improve 대신 아래 예문에서 improve가 어디에 들어가는지 봐요.');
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
  const [adultMode, setAdultMode] = useState(false);
  const [adult, setAdult] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [aiError, setAiError] = useState('');
  const [today, setToday] = useState('');
  const [progress, setProgress] = useState<Progress | null>(null);
  const todayIndex = adultMode ? 0 : indexFor(progress, today);
  const lesson = lessons[todayIndex];
  const writing = writingHints(sentence, lesson.word);
  const lessonDone = !adultMode && Boolean(progress && (progress.completedOn === today || progress.index === lessons.length - 1));
  const reviewLesson = (word: string) => lessons.find(item => item.word === word) ?? lessons[0];
  const [review, setReview] = useState<Review | null>(null);
  const [reviewAnswer, setReviewAnswer] = useState('');
  const [reviewDone, setReviewDone] = useState(false);
  const [reviewHidden, setReviewHidden] = useState(false);
  const [reviewNote, setReviewNote] = useState('');
  const [audioError, setAudioError] = useState('');
  const activeAudio = useRef<HTMLAudioElement | null>(null);
  const examples = examplePairs[lesson.word] ?? [];
  const corrected = feedback?.corrected.english.trim() ?? '';
  const localResult = feedback ? null : localFix(sentence);
  const reviewedEnglish = corrected || localResult?.english || '';
  const comparison = reviewedEnglish ? compareSentences(sentence.trim(), reviewedEnglish) : null;
  const changedBefore = Boolean(comparison?.before.some(part => part.changed));
  const changedAfter = comparison?.after.filter(part => part.changed).map(part => part.text) ?? [];
  const canPracticeCorrection = corrected.length > 0 && corrected.length <= 240 &&
    usesWord(corrected, lesson.word) && safeExample(corrected);
  const practice = canPracticeCorrection ? corrected : examples[0]?.english ?? '';
  const practiceSource = canPracticeCorrection ? 'correction' : 'example';
  const due = !adultMode && step === 0 && review && !reviewHidden && Boolean(today) && review.due <= today;

  useEffect(() => {
    setAdultMode(new URLSearchParams(window.location.search).get('mode') === 'adult-test');
    function refresh() {
      setToday(koreaDay());
      try { setReview(readReview()); setProgress(readProgress()); } catch { /* Storage can be unavailable in private contexts. */ }
    }
    refresh();
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, []);

  function saveReview() {
    if (!practice || !usesWord(practice, lesson.word) || !safeExample(practice)) {
      setReviewNote('아직 저장할 복습 문장이 없어요.');
      return;
    }
    const now = Date.now();
    const card: Review = { sentence: practice, word: lesson.word, due: koreaDay(now + dayMs), expires: koreaDay(now + 7 * dayMs), source: practiceSource };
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
  useEffect(() => () => {
    activeAudio.current?.pause();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }, []);
  function playExample(english: string) {
    activeAudio.current?.pause();
    if (!window.speechSynthesis) {
      setAudioError('이 브라우저에서는 예문 듣기를 쓸 수 없어요.');
      return;
    }
    const utterance = new SpeechSynthesisUtterance(english);
    utterance.lang = 'en-US';
    utterance.rate = 0.85;
    window.speechSynthesis.cancel();
    setAudioError('');
    utterance.onerror = event => {
      if (event.error !== 'interrupted' && event.error !== 'canceled') {
        setAudioError('예문을 재생하지 못했어요. 잠시 후 다시 눌러 주세요.');
      }
    };
    window.speechSynthesis.speak(utterance);
  }
  function speakWord() {
    activeAudio.current?.pause();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setAudioError('');
    const query = new URLSearchParams({ course: 'middle2', day: String(lesson.courseDay), word: lesson.word });
    const player = new Audio(clipUrl(`/api/pronunciation?${query}`));
    activeAudio.current = player;
    // Reuse the same recorded word audio as the course screen.
    const fail = () => { if (activeAudio.current === player) setAudioError('단어 음원을 재생하지 못했어요. 다시 눌러 주세요.'); };
    player.addEventListener('error', fail, { once: true });
    void player.play().catch(fail);
  }
  async function correct() {
    if (!adultMode || !adult || waiting) return;
    if (!safeExample(sentence)) {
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
      setAiError('교정 연결이 늦어지고 있어요. 뒤로 가서 다시 시도하거나 복습으로 넘어갈 수 있어요.');
    } finally { setWaiting(false); }
  }
  function advance() {
    setNote('');
    setHint(false);
    setStep(n => n + 1);
  }
  function checkWriting() {
    if (!usesWord(sentence, lesson.word)) {
      setNote('오늘 단어가 들어가야 검수할 수 있어요.');
      document.getElementById('family-sentence')?.focus();
      return;
    }
    if (!hasSentenceContext(sentence, lesson.word)) {
      setNote('단어만 쓰기보다 짧은 문장으로 써 보세요. 문법이 틀려도 괜찮아요.');
      return;
    }
    if (adultMode && !adult) {
      setNote('첫 화면에서 성인 테스트 안내를 확인해 주세요.');
      return;
    }
    if (adultMode && !safeExample(sentence)) {
      setNote('이메일, 링크, 전화번호를 지운 예문만 쓸 수 있어요.');
      return;
    }
    advance();
    if (adultMode) void correct();
  }
  function checkRecall() {
    if (!answerFor(recall, lesson.word)) { setNote('아직 아니에요. 아래 힌트를 눌러 다시 생각해 보세요.'); return; }
    setNote('');
    setDone(true);
    if (adultMode) return;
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
          <span className="rounded-full bg-[#e2edd7] px-3 py-1 text-sm font-medium">{adultMode ? '성인 예문 테스트' : '중2 겨울방학 · 하루 한 단어'}</span>
        </header>
        <section className="rounded-3xl border border-[#d9e4d6] bg-white p-5 shadow-sm sm:p-8" aria-labelledby="trial-title">
          {due && review ? <>
            <p className="mb-2 text-sm font-semibold text-[#205e45]">저장한 문장 · 다시 기억하기</p>
            <h1 id="trial-title" className="text-3xl font-bold tracking-tight">저장한 문장으로 복습해요</h1>
            <p className="mt-3">{reviewDone ? '밑줄 자리에 들어갈 단어와 문장을 확인했어요.' : '어제 저장한 문장에 들어갈 단어를 기본형으로 써 보세요.'}</p>
            <p className="mt-3 text-sm">{review.source === 'correction' ? '교정된 내 문장' : '추천 예문'}</p>
            <p lang="en" className="mt-2 break-words rounded-xl bg-[#eef4eb] p-3 text-xl font-semibold">{reviewDone ? review.sentence : maskedSentence(review.sentence, review.word)}</p>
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
          <p className="mb-2 text-sm font-semibold text-[#205e45]">{['1 / 4 · 오늘의 단어','2 / 4 · 나의 영작','3 / 4 · 내 문장 검수 결과','4 / 4 · 안 보고 기억하기'][step]}</p>
          {step === 0 && <>
            <h1 id="trial-title" className="text-3xl font-bold tracking-tight">{lessonDone ? (todayIndex === lessons.length - 1 ? '24개 단어를 다 마쳤어요!' : '오늘 단어는 끝!') : '오늘 단어 하나'}</h1>
            <div className="mt-4"><WordCard word={lesson.word} meaning={lesson.meaning} tag={`${todayIndex + 1}번째 단어 / ${lessons.length}`} onPlay={speakWord} /></div>
            <p className="mt-4 leading-relaxed">{lessonDone ? (todayIndex === lessons.length - 1 ? '저장한 문장으로 복습을 이어갈 수 있어요.' : '내일은 이 브라우저에서 다음 단어가 열려요.') : '뜻을 보고, 이 단어로 네 이야기를 한 문장 써 봐요.'}</p>
            {!lessonDone && lesson.word === 'improve' && <p className="mt-3 text-sm" lang="en">예시: I want to improve my English.</p>}
            {adultMode && <label className="mt-5 flex items-start gap-2 rounded-xl border border-[#d9e4d6] p-3 text-sm"><input type="checkbox" checked={adult} onChange={e => setAdult(e.target.checked)} className="mt-1" /> 성인이며, 개인정보 없는 테스트 문장만 Groq로 보내는 데 동의해요.</label>}
          </>}
          {step === 1 && <>
            <h1 id="trial-title" className="text-3xl font-bold tracking-tight">내 문장을 한 줄 써요</h1>
            <p className="mt-3"><strong lang="en">{lesson.word}</strong>를 넣어 네 이야기 한 줄을 영어로 써 보세요.</p>
            <label htmlFor="family-sentence" className="mt-5 block font-semibold">내 영어 문장</label>
            <textarea id="family-sentence" aria-describedby="family-writing-guide" aria-invalid={writing.missing && Boolean(note)} value={sentence} onChange={e => {setSentence(e.target.value); setNote('');}} maxLength={240} lang="en" rows={4} inputMode="text" autoComplete="off" autoCapitalize="sentences" placeholder={`오늘 단어: ${lesson.word}`}
              className="mt-2 min-h-32 w-full resize-y rounded-xl border border-[#bdcfbe] p-3 text-lg leading-relaxed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#206548]" />
            <div id="family-writing-guide" className="mt-2 space-y-1 text-sm leading-relaxed" aria-live="polite">
              <p className="text-[#43564a]">영어 {writing.count}단어 · 3단어 이상을 추천해요.</p>
              {writing.short && <p className="text-[#854d0e]">무엇을, 언제 했는지 한 단어 더 붙여볼까요? 이미 완성한 짧은 문장이면 그대로 검수해도 돼요.</p>}
              {writing.missing && <p className="font-medium text-[#991b1b]">오늘 단어 <strong lang="en">{lesson.word}</strong>{lesson.word === 'improve' ? ' 또는 improves, improved, improving' : ' 또는 그 변형'}를 넣어 보세요.</p>}
              {note && !(writing.missing && note === '오늘 단어가 들어가야 검수할 수 있어요.') && <p className="font-semibold text-[#991b1b]">{note}</p>}
            </div>
            <button type="button" disabled={!sentence.trim() || (adultMode && !adult)} onClick={checkWriting}
              className="mt-4 min-h-12 w-full rounded-xl bg-[#206548] px-5 py-2 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#206548] disabled:bg-[#e3eae1] disabled:text-[#425247]">
              {adultMode ? 'AI로 문장 검수하기' : '문장 검수하기'}
            </button>
          </>}
          {step === 2 && <>
            <h1 id="trial-title" className="text-3xl font-bold tracking-tight">내 문장 검수 결과</h1>
            <div className="mt-4 rounded-xl bg-[#eef4eb] p-3">
                <p className="text-sm font-semibold">내가 쓴 문장</p>
                <p className="mt-1 break-words text-lg font-semibold" lang="en">{comparison ? <CorrectionWords parts={comparison.before} original /> : sentence}</p>
                {comparison && <div role="status" className="mt-3 border-t border-[#d9e4d6] pt-3">
                  {changedBefore && <p className="text-sm font-semibold text-[#991b1b]">△ 빨간색: 고칠 부분</p>}
                  {!changedBefore && changedAfter.length > 0 && <p className="text-sm font-semibold text-[#991b1b]">△ 빠진 부분: <span lang="en">{changedAfter.join(' · ')}</span></p>}
                  {!changedBefore && changedAfter.length === 0 && <p className="text-sm text-[#205e45]">○ 이번 교정에서 바뀐 부분이 없어요.</p>}
                  <p className="mt-2 text-sm font-semibold text-[#205e45]">{feedback ? '✓ 올바른 문장' : '✓ 이 규칙을 반영한 문장'}</p>
                  <p className="mt-1 break-words text-lg"><CorrectionWords parts={comparison.after} original={false} /></p>
                  {feedback && <p className="mt-1 text-sm">{feedback.corrected.korean}</p>}
                  {(feedback?.explanation || localResult?.reason) && <p className="mt-2 break-words text-sm"><strong>고친 이유:</strong> {feedback?.explanation || localResult?.reason}</p>}
                </div>}
            {adultMode && waiting && <p role="status" className="mt-3 text-sm">AI가 문장을 확인하고 있어요…</p>}
            {adultMode && aiError && <p role="status" className="mt-3 text-sm">{aiError}</p>}
            {!feedback && !localResult && !waiting && <div role="status" className="mt-3 border-t border-[#d9e4d6] pt-3 text-sm leading-relaxed">
              <p className="font-semibold">기본 검수 결과 · 기기 내 규칙</p>
              <ul className="ml-5 list-disc">{localTips(sentence).map(tip => <li key={tip}>{tip}</li>)}</ul>
              {examples[0] && <p className="mt-2"><strong>참고할 문장:</strong> <span className="break-words" lang="en">{examples[0].english}</span></p>}
            </div>}
            </div>
            <section aria-labelledby="trial-extra-examples" className="mt-6 border-t border-[#d9e4d6] pt-4">
              <h2 id="trial-extra-examples" className="text-lg font-bold">추가 예문 두 개</h2>
              <p className="mt-1 text-sm">참고로 듣고 읽어 봐요. 여기에 더 쓸 필요는 없어요.</p>
              <ul className="mt-3 grid gap-3">
              {examples.map((example, i) => <li key={example.english} className="rounded-xl border border-[#d9e4d6] p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold">예문 {i + 1}</p>
                  <button type="button" aria-label={`${i + 1}번 추가 예문 듣기`} onClick={() => playExample(example.english)} className="min-h-11 rounded-xl border border-[#bdcfbe] px-3 text-sm font-semibold">듣기</button>
                </div>
                <p className="mt-1 break-words text-lg font-semibold" lang="en">{example.english}</p>
                <p className="mt-1 text-sm">{example.korean}</p>
              </li>)}
              </ul>
            </section>
            {!adultMode && <div className="mt-4 rounded-xl border border-[#d9e4d6] p-3">
              <p className="text-sm">교정되지 않은 원문 대신 첫 번째 추천 문장으로 복습해요.</p>
              <button type="button" onClick={saveReview} disabled={!practice} className="mt-2 min-h-12 rounded-xl border border-[#bdcfbe] px-4 py-2 font-semibold disabled:opacity-50">내일 복습에 저장</button>
            </div>}
          </>}
          {step === 3 && <>
            <h1 id="trial-title" className="text-3xl font-bold tracking-tight">{done ? '오늘 단어를 기억했어요!' : '영어 단어를 기억해요'}</h1>
            {done ? <><p className="mt-4 leading-relaxed">내일은 이 브라우저에서 다음 단어를 만나요.</p>
              <p className="mt-4 break-words text-xl font-semibold" lang="en">{practice}</p></> :
              <><p className="mt-3">복습 문장의 빈칸에 들어갈 영어 단어를 기본형으로 써 보세요.</p>
              <p className="mt-3 break-words rounded-xl bg-[#eef4eb] p-3 text-lg font-semibold" lang="en">{maskedSentence(practice, lesson.word)}</p>
              <label htmlFor="family-word" className="mt-5 block font-semibold">기억나는 영어 단어</label>
              <input id="family-word" value={recall} onChange={e => {setRecall(e.target.value); setNote('');}} maxLength={30} autoComplete="off" autoCapitalize="none" spellCheck={false} lang="en"
               className="mt-2 w-full rounded-xl border border-[#bdcfbe] p-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#206548]" />
              <button type="button" onClick={() => setHint(v => !v)} aria-expanded={hint} className="mt-3 min-h-12 rounded-xl border border-[#bdcfbe] px-4 py-2 font-semibold">{hint ? '힌트 가리기' : '힌트 보기'}</button>
              {hint && <p className="mt-2">뜻: {lesson.meaning} · 첫 글자: <strong lang="en">{lesson.word[0]}</strong></p>}
              <details className="mt-5 rounded-xl border border-[#d9e4d6] p-3"><summary className="cursor-pointer font-semibold">복습 문장 보기</summary><p className="mt-2 break-words" lang="en">{practice}</p></details></>}
          </>}
          {note && step !== 1 && <p className="mt-3 text-sm font-semibold text-[#315745]" role="status">{note}</p>}
          <div className="mt-7 flex flex-wrap gap-3">
            {!done && step !== 1 && !(step === 0 && (!today || lessonDone)) && <button type="button" disabled={waiting || (step === 0 && adultMode && !adult) || (step === 3 && !recall.trim())}
              onClick={step === 3 ? checkRecall : advance}
              className="min-h-12 rounded-xl bg-[#206548] px-5 py-2 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#206548] disabled:bg-[#e3eae1] disabled:text-[#425247]">
              {['한 문장 쓰기','','빈칸으로 외우기','정답 확인'][step]}
            </button>}
            {done && <a href="/" className="inline-flex min-h-12 items-center rounded-xl bg-[#206548] px-5 py-2 font-semibold text-white">English Loop 둘러보기</a>}
            {step > 0 && <button type="button" disabled={waiting} onClick={() => {setHint(false); setNote(''); setRecall(''); if (done || step === 1) setAdult(false); setFeedback(null); setAiError(''); if(done){setDone(false);setSentence('');setStep(0);}else{setStep(n => n - 1);}}}
              className="min-h-12 rounded-xl border border-[#bdcfbe] px-4 py-2 font-semibold">{done ? '처음부터' : '뒤로'}</button>}
          </div>
          </>}
          {audioError && <p className="mt-3 text-sm" role="status">{audioError}</p>}
          {reviewNote && <p className="mt-3 text-sm font-semibold text-[#315745]" role="status">{reviewNote}</p>}
          {!adultMode && review && <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            {!due && <span>{review.due}부터 이 브라우저에서 복습할 수 있어요.</span>}
            <button type="button" onClick={clearReview} className="min-h-10 underline">저장한 복습 문장 지우기</button>
          </div>}
        </section>
        <p className="mt-4 text-sm leading-relaxed text-[#43564a]">{adultMode ? '성인 예문 테스트는 이 브라우저의 학생 학습 기록을 바꾸지 않아요.' : '학생 문장은 외부로 보내지 않아요. 오늘 학습 진행은 이 브라우저에 남아요.'}</p>
      </div>
    </main>
  );
}
