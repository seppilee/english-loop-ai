'use client';

import { useState } from 'react';

const lesson = {
  word: 'improve',
  meaning: '향상시키다, 나아지다',
  examples: ['I want to improve my English.', 'Reading helps me improve my vocabulary.'],
  cue: 'I want to improve …',
};
const usesWord = (sentence: string) => /\bimprov(?:e[sd]?|ing)\b/i.test(sentence);
const answerFor = (text: string) => text.trim().toLowerCase() === lesson.word;

export default function FamilyTrialPage() {
  const [step, setStep] = useState(0);
  const [sentence, setSentence] = useState('');
  const [recall, setRecall] = useState('');
  const [hint, setHint] = useState(false);
  const [note, setNote] = useState('');
  const [done, setDone] = useState(false);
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
          <div className="mb-5 flex gap-2" aria-label={`${step + 1}단계, 전체 3단계`}>
            {[0,1,2].map(n => <div key={n} className={`h-2 flex-1 rounded-full ${n <= step ? 'bg-[#206548]' : 'bg-[#e6eee3]'}`} />)}
          </div>
          <p className="mb-2 text-sm font-semibold text-[#205e45]">{['1 / 3 · 부모님 먼저','2 / 3 · 아이의 영작','3 / 3 · 안 보고 기억하기'][step]}</p>
          {step === 0 && <>
            <h1 id="trial-title" className="text-3xl font-bold tracking-tight">오늘의 중요 단어</h1>
            <p className="mb-1 mt-5 text-4xl font-bold" lang="en">{lesson.word}</p>
            <p className="mt-2">{lesson.meaning}</p>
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
            <p className="mt-2 text-sm text-[#43564a]">이 단계에서는 단어를 썼는지만 확인해요. 문법 교정은 하지 않아요.</p>
          </>}
          {step === 2 && <>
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
            {!done && <button type="button" disabled={(step === 1 && !sentence.trim()) || (step === 2 && !recall.trim())}
              onClick={step === 0 ? advance : step === 1 ? checkWriting : checkRecall}
              className="min-h-12 rounded-xl bg-[#206548] px-5 py-2 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#206548] disabled:bg-[#e3eae1] disabled:text-[#425247]">
              {['단어로 영작하기','한 번 더 기억하기','정답 확인'][step]}
            </button>}
            {done && <a href="/" className="inline-flex min-h-12 items-center rounded-xl bg-[#206548] px-5 py-2 font-semibold text-white">English Loop 둘러보기</a>}
            {step > 0 && <button type="button" onClick={() => {setHint(false); setNote(''); setRecall(''); if(done){setDone(false);setSentence('');setStep(0);}else{setStep(n => n - 1);}}}
              className="min-h-12 rounded-xl border border-[#bdcfbe] px-4 py-2 font-semibold">{done ? '처음부터' : '뒤로'}</button>}
          </div>
        </section>
        <p className="mt-4 text-sm leading-relaxed text-[#43564a]">고정 예문으로 진행하는 시안이에요. 이름이나 학교를 쓰지 마세요. 입력한 글은 이 화면에서만 쓰고 전송하거나 저장하지 않아요.</p>
      </div>
    </main>
  );
}
