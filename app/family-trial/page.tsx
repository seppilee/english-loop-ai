'use client';

import { useState } from 'react';

const endings = [
  { word: 'apples', ko: '사과', sample: 'I like apples.' },
  { word: 'cats', ko: '고양이', sample: 'I like cats.' },
  { word: 'soccer', ko: '축구', sample: 'I like soccer.' },
] as const;

export default function FamilyTrialPage() {
  const [step, setStep] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [review, setReview] = useState(false);
  const picked = chosen === null ? null : endings[chosen];
  return (
    <main className="min-h-screen bg-[#f4f6ef] px-4 py-8 text-[#182620] sm:py-14">
      <div className="mx-auto max-w-xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <a href="/" className="font-bold tracking-tight underline-offset-4 hover:underline">English Loop</a>
          <span className="rounded-full bg-[#e2edd7] px-3 py-1 text-sm font-medium">가족 첫 체험 · 약 3분</span>
        </header>
        <section className="rounded-3xl border border-[#d9e4d6] bg-white p-5 shadow-sm sm:p-8" aria-labelledby="trial-title">
          <div className="mb-5 flex gap-2" aria-label={`${step + 1}단계, 전체 3단계`}>
            {[0,1,2].map((n) => <div key={n} className={`h-2 flex-1 rounded-full ${n <= step ? 'bg-[#206548]' : 'bg-[#e6eee3]'}`} />)}
          </div>
          <div aria-live="polite">
            {step === 0 && <>
              <p className="mb-2 text-sm font-semibold text-[#205e45]">1 / 3 · 부모님 먼저</p>
              <h1 id="trial-title" className="text-3xl font-bold tracking-tight">부모님이 한 줄 읽어요</h1>
              <p className="mt-3 text-base leading-relaxed">아이에게 먼저 읽어 주세요. 잘 읽는 것보다 같이 시작하는 게 중요해요.</p>
              <p className="mb-1 mt-6 text-3xl font-bold" lang="en">I like apples.</p>
              <p>나는 사과를 좋아해요.</p>
            </>}
            {step === 1 && <>
              <p className="mb-2 text-sm font-semibold text-[#205e45]">2 / 3 · 아이 차례</p>
              <h1 id="trial-title" className="text-3xl font-bold tracking-tight">좋아하는 걸 말해요</h1>
              <p className="mb-4 mt-3 text-base">하나를 골라 문장을 완성하고 소리 내어 말해 보세요.</p>
              <div className="flex flex-wrap gap-2" aria-label="내가 좋아하는 것">
                {endings.map((option, n) => (
                  <button key={option.word} type="button" aria-pressed={chosen === n}
                    onClick={() => setChosen(n)}
                    className={`min-h-12 rounded-xl border px-4 py-2 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#206548] ${chosen === n ? 'border-[#206548] bg-[#e2edd7]' : 'border-[#bdcfbe] bg-white'}`}>
                    {option.ko}
                  </button>
                ))}
              </div>
              <p className="mt-5 text-3xl font-bold" lang="en">{picked?.sample ?? 'I like …'}</p>
              {picked && <p className="mt-1">‘I like’ 뒤에 좋아하는 걸 붙이면 돼요.</p>}
            </>}
            {step === 2 && <>
              <p className="mb-2 text-sm font-semibold text-[#205e45]">3 / 3 · 첫 연습 끝</p>
              <h1 id="trial-title" className="text-3xl font-bold tracking-tight">한 문장을 같이 말했어요</h1>
              <p className="mt-4 text-2xl font-bold" lang="en">{picked?.sample}</p>
              <p className="mt-3 leading-relaxed">내일 부모님이 “뭘 좋아해?”라고 물으면, 화면을 보지 않고 영어로 말해 봐요.</p>
              <button type="button" onClick={() => setReview(v => !v)} aria-expanded={review}
                className="mt-5 min-h-12 rounded-xl border border-[#bdcfbe] px-4 py-2 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#206548]">
                {review ? '힌트 가리기' : '내일 복습 힌트 보기'}
              </button>
              {review && <p className="mt-2" lang="en">I like {picked?.word}.</p>}
            </>}
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            {step < 2 ? <button type="button" disabled={step === 1 && !picked} onClick={() => setStep(n => n + 1)}
              className="min-h-12 rounded-xl bg-[#206548] px-5 py-2 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#206548] disabled:bg-[#e3eae1] disabled:text-[#425247]">
              {step === 0 ? '아이 차례로' : '말했어요'}
            </button> : <a href="/" className="inline-flex min-h-12 items-center rounded-xl bg-[#206548] px-5 py-2 font-semibold text-white">English Loop 둘러보기</a>}
            {step > 0 && <button type="button" onClick={() => {setReview(false); if (step === 2) {setChosen(null); setStep(0);} else {setStep(0);}}}
              className="min-h-12 rounded-xl border border-[#bdcfbe] px-4 py-2 font-semibold">{step === 2 ? '처음부터' : '뒤로'}</button>}
          </div>
        </section>
        <p className="mt-4 text-sm leading-relaxed text-[#43564a]">고정 예문으로 진행하는 시안이에요. 로그인, 이름 입력, 녹음, 학습 기록 저장은 하지 않아요.</p>
      </div>
    </main>
  );
}
