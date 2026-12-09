'use client';

import { useState } from 'react';
import { WordCard } from '../word-card';

const lesson = {
  word: 'improve',
  meaning: '향상시키다, 나아지다',
  examples: ['I want to improve my English.', 'Reading helps me improve my vocabulary.'],
  cue: 'I want to improve …',
  pronunciation: '/ɪmˈpruːv/', related: 'improvement · improve your skills',
};
const usesWord = (sentence: string) => /\bimprov(?:e[sd]?|ing)\b/i.test(sentence);
const answerFor = (text: string) => text.trim().toLowerCase() === lesson.word;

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
        body: JSON.stringify({ word: lesson.word, sentence: sentence.trim(), course: 'exam', day: 23 }),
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
    if (!usesWord(sentence)) {
      setNote('오늘 단어 improve를 넣어 한 문장을 써 보세요.');
      return;
    }
    if ((sentence.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) ?? []).length < 3) {
      setNote('무엇을 향상시키고 싶은지 넣어 영어 단어 세 개 이상으로 써 보세요.');
      return;
    }
    advance();
  }
  function checkRecall() {
    if (!answerFor(recall)) { setNote('아직 아니에요. 예문이 필요하면 아래 힌트를 눌러요.'); return; }
    setNote('');
    setDone(true);
  }

  return (
    <main className="min-h-screen bg-[#f4f6ef] px-4 py-8 text-[#182620] sm:py-14">
      <div className="mx-auto max-w-xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <a href="/" className="font-bold tracking-tight underline-offset-4 hover:underline">English Loop</a>
          <span className="rounded-full bg-[#e2edd7] px-3 py-1 text-sm font-medium">중2·중3 겨울방학 · 첫 체험</span>
        </header>
        <section className="rounded-3xl border border-[#d9e4d6] bg-white p-5 shadow-sm sm:p-8" aria-labelledby="trial-title">
          <div className="mb-5 flex gap-2" aria-label={`${step + 1}단계, 전체 4단계`}>
            {[0,1,2,3].map(n => <div key={n} className={`h-2 flex-1 rounded-full ${n <= step ? 'bg-[#206548]' : 'bg-[#e6eee3]'}`} />)}
          </div>
          <p className="mb-2 text-sm font-semibold text-[#205e45]">{['1 / 4 · 오늘의 단어','2 / 4 · 나의 영작','3 / 4 · 교정 보기','4 / 4 · 안 보고 기억하기'][step]}</p>
          {step === 0 && <>
            <h1 id="trial-title" className="text-3xl font-bold tracking-tight">오늘의 중요 단어</h1>
            <div className="mt-4"><WordCard word={lesson.word} meaning={lesson.meaning} tag="필수 동사 · 기존 데모 어휘 23번" pronunciation={lesson.pronunciation} related={lesson.related} onPlay={speakWord} /></div>
            <p className="mt-3 text-sm leading-relaxed"><strong>학습 포인트:</strong> 영어 실력이나 점수처럼 더 좋아지게 하는 대상을 바로 뒤에 붙여 자주 써요. 23번은 앱의 학습 순서이고, 사용 빈도 순위는 아니에요.</p>
            <p className="mt-4 leading-relaxed">예문을 소리 내어 읽고, 이번 겨울방학에 네가 어떤 걸 더 잘하고 싶은지 생각해 봐요.</p>
            <p className="mt-3 text-xl font-semibold" lang="en">{lesson.examples[0]}</p>
            <p className="mt-1 text-sm">나는 영어 실력을 높이고 싶어요.</p>
          </>}
          {step === 1 && <>
            <h1 id="trial-title" className="text-3xl font-bold tracking-tight">내 문장을 한 줄 써요</h1>
            <p className="mt-3"><strong lang="en">{lesson.word}</strong>를 넣어, 네가 더 잘하고 싶은 걸 영어로 써 보세요.</p>
            <label htmlFor="family-sentence" className="mt-5 block font-semibold">내 영어 문장</label>
            <textarea id="family-sentence" value={sentence} onChange={e => {setSentence(e.target.value); setNote('');}} maxLength={240} lang="en" rows={4} inputMode="text" autoComplete="off" autoCapitalize="sentences" placeholder={lesson.cue}
              className="mt-2 min-h-32 w-full resize-y rounded-xl border border-[#bdcfbe] p-3 text-lg leading-relaxed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#206548]" />
            <p className="mt-2 text-sm text-[#43564a]">먼저 단어를 썼는지 확인하고, 다음 화면에서 교정을 볼 수 있어요.</p>
          </>}
          {step === 2 && <>
            <h1 id="trial-title" className="text-3xl font-bold tracking-tight">내 문장 교정 보기</h1>
            <p className="mt-4 break-words rounded-xl bg-[#eef4eb] p-3 text-lg font-semibold" lang="en">{sentence}</p>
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
            {done ? <><p className="mt-4 leading-relaxed">내일 ‘향상시키다’를 영어로 떠올리고, 내가 쓴 문장을 다시 말해 봐요.</p>
              <p className="mt-4 break-words text-xl font-semibold" lang="en">{sentence}</p></> :
              <><p className="mt-3">내가 쓴 문장에 있었던 ‘향상시키다’는 영어로 뭐였나요?</p>
              <label htmlFor="family-word" className="mt-5 block font-semibold">기억나는 영어 단어</label>
              <input id="family-word" value={recall} onChange={e => {setRecall(e.target.value); setNote('');}} maxLength={30} autoComplete="off" autoCapitalize="none" spellCheck={false} lang="en"
               className="mt-2 w-full rounded-xl border border-[#bdcfbe] p-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#206548]" />
              <button type="button" onClick={() => setHint(v => !v)} aria-expanded={hint} className="mt-3 min-h-12 rounded-xl border border-[#bdcfbe] px-4 py-2 font-semibold">{hint ? '힌트 가리기' : '힌트 보기'}</button>
              {hint && <p className="mt-2" lang="en">{lesson.examples[1].replace('improve','im____e')}</p>}
              <details className="mt-5 rounded-xl border border-[#d9e4d6] p-3"><summary className="cursor-pointer font-semibold">내가 쓴 첫 문장 보기</summary><p className="mt-2 break-words" lang="en">{sentence}</p></details></>}
          </>}
          {note && <p className="mt-3 text-sm font-semibold text-[#315745]" role="status">{note}</p>}
          <div className="mt-7 flex flex-wrap gap-3">
            {!done && <button type="button" disabled={waiting || (step === 1 && !sentence.trim()) || (step === 3 && !recall.trim())}
              onClick={step === 1 ? checkWriting : step === 3 ? checkRecall : advance}
              className="min-h-12 rounded-xl bg-[#206548] px-5 py-2 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#206548] disabled:bg-[#e3eae1] disabled:text-[#425247]">
              {['단어로 영작하기','내 문장 교정 보기','한 번 더 기억하기','정답 확인'][step]}
            </button>}
            {done && <a href="/" className="inline-flex min-h-12 items-center rounded-xl bg-[#206548] px-5 py-2 font-semibold text-white">English Loop 둘러보기</a>}
            {step > 0 && <button type="button" disabled={waiting} onClick={() => {setHint(false); setNote(''); setRecall(''); setAdult(false); setFeedback(null); setAiError(''); setShowTips(false); if(done){setDone(false);setSentence('');setStep(0);}else{setStep(n => n - 1);}}}
              className="min-h-12 rounded-xl border border-[#bdcfbe] px-4 py-2 font-semibold">{done ? '처음부터' : '뒤로'}</button>}
          </div>
        </section>
        <p className="mt-4 text-sm leading-relaxed text-[#43564a]">고정 예문으로 진행하는 시안이에요. 이름이나 학교를 쓰지 마세요. 학생 경로의 입력은 이 화면에서만 쓰며, 전송하거나 저장하지 않아요.</p>
      </div>
    </main>
  );
}
