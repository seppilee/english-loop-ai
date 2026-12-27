'use client';

import { PenLine } from 'lucide-react';
import { buildFollowupPrompt } from '@/lib/ai-followup';
import { WordCard } from './word-card';
import { AiTutor } from './ai-tutor';
import { clipUrl, preloadClip } from '@/lib/audio-clips';
import { lessons, normalizeSentence } from '@/lib/lesson';
import { courseCatalog, COURSE_LENGTH, COURSE_SENTENCES, isBusinessCourse } from '@/lib/course-catalog';
import { businessProgress, businessWordDetails } from '@/lib/business-study';
import { canRequestCorrection, englishWords, qualifiesForWriting } from '@/lib/study-rewards';
import { findRecallDay } from '@/lib/course-recall';
import { compareSentences, type SentencePart } from '@/lib/sentence-diff';
import { useEffect, useRef, useState } from 'react';
import { findCourseLesson, getCourseDay, upcomingCourseLessons, type CourseFeedback, type CourseHistory, type CourseId, type CourseRecord, type RecallEvent, type StudySentence } from '@/lib/course-learning';

type Props = {
  course: CourseId;
  date: string;
  history: CourseHistory;
  onSave: (day: number, result: CourseRecord) => Promise<boolean>;
  onRecall: (day: number, event: RecallEvent) => Promise<boolean>;
  onComplete: (day: number) => Promise<boolean>;
  earnsRewards: boolean;
  writingAward: boolean;
};

export function SentenceCourse({ course, date, history: allHistory, onSave, onRecall, onComplete, earnsRewards, writingAward }: Props) {
  const selfStudy = isBusinessCourse(course);
  const history = Object.fromEntries(Object.entries(allHistory).filter(([day]) => Number(day) <= COURSE_LENGTH));
  const [reviewDay, setReviewDay] = useState<number>();
  const [revisingDay, setRevisingDay] = useState<number>();
  const { latest, sunday, day, canStart } = getCourseDay(history, date);
  const todayDay = canStart || latest === 0 ? day : latest;
  const activeDay = reviewDay ?? todayDay;
  const upcoming = selfStudy ? upcomingCourseLessons(course, todayDay) : [];
  const lesson = findCourseLesson(course, activeDay);
  const saved = history[activeDay];
  const canRevise = Boolean(earnsRewards && !writingAward && lesson && saved && saved.date === date &&
    !qualifiesForWriting(saved.draft, lesson.word));
  const revising = canRevise && revisingDay === activeDay;
  const count = Object.values(history).reduce((sum, result) => sum + 1 + result.examples.length + result.review.length, 0);
  const progress = Object.keys(history).length;
  const recallDay = !sunday && reviewDay === undefined ? findRecallDay(history, date) : undefined;

  return (
    <section className="sentence-pack" aria-labelledby="course-title">
      <div className="section-heading"><h2 id="course-title">{courseCatalog[course].title} · 1개월</h2></div>
      {selfStudy ? <BusinessProgress course={course} history={history} date={date} /> : null}
      {lesson ? <>
        <div className="section-heading">
          <span className="step-pill">STEP 01</span>
          <h2>{saved && reviewDay ? '복습 단어' : '오늘의 단어'}</h2>
          <span className="subtle">하루 한 단어</span>
        </div>
        <CourseWord key={lesson.day} course={course} lesson={lesson} />
        {upcoming.length > 0 ? <details className="panel course-summary" key={course}>
          <summary><strong>다음 일주일 단어 미리보기 ({upcoming.length}개)</strong></summary>
          <p>월~토 기준 다음 학습 단어예요. 미리 봐도 학습 진도와 완료 기록은 바뀌지 않아요.</p>
          <ol className="course-preview-list">
            {upcoming.map(entry => <li key={entry.day}>
              <span className="subtle">{entry.day}회 </span><strong lang="en">{entry.word}</strong><br />
              <span>{entry.meaning}</span>
            </li>)}
          </ol>
        </details> : null}
        <div className="section-heading space-top">
          <span className="step-pill">STEP 02</span><h2>나만의 영어 문장 만들기</h2>
        </div>
        {recallDay !== undefined ? <CourseRecallPractice
          key={`${recallDay}-${date}`}
          word={findCourseLesson(course, recallDay)?.word}
          record={history[recallDay]}
          canOpenHint={earnsRewards || selfStudy}
          selfStudy={selfStudy}
          onEvent={event => onRecall(recallDay, event)}
        /> : null}
        {saved && !revising ? <div className="panel">
          <strong>내가 쓴 문장</strong><p lang="en" className="course-draft">{saved.draft}</p>
          {canRevise ? <button type="button" className="secondary" onClick={() => setRevisingDay(activeDay)}>다시 써서 500원에 도전</button> : null}
        </div> : revising || (canStart && activeDay === day)
          ? <CourseWriting
              key={activeDay}
              course={course}
              day={activeDay}
              word={lesson.word}
              date={date}
              initialDraft={revising ? saved?.draft : undefined}
              onSave={async (number, result) => {
                const savedResult = await onSave(number, result);
                if (savedResult) setRevisingDay(undefined);
                return savedResult;
              }}
              earnsRewards={earnsRewards}
              selfStudy={selfStudy}
            />
          : <p className="note">다음 학습일에 이 단어로 영작을 시작할 수 있어요.</p>}
        {saved ? <CourseSentences course={course} result={saved} /> : null}
        {saved && !revising ? <AiTutor key={`${course}-${activeDay}-${saved.draft}`} course={course} day={activeDay} sentence={saved.draft} corrected={saved.corrected.english} /> : null}
        {selfStudy && saved ? <SelfCheck key={activeDay} saved={saved} onComplete={() => onComplete(activeDay)} /> : null}
      </> : null}
      <div className="panel course-summary">
        <p>월~토 하루 한 단어 · 4주 24회 · 일요일 복습</p>
        <div className="progress-line"><span>교정 기록 {progress} / {COURSE_LENGTH}회</span><strong>{count.toLocaleString('ko-KR')} / {COURSE_SENTENCES}문장</strong></div>
        <progress className="pack-meter" aria-label="과정 문장 진도" max={COURSE_SENTENCES} value={count} />
        <p>매회 교정 1개와 예문 2개를 모아요. 여섯 번째 학습마다 복습 예문 2개가 추가돼요.</p>
        {sunday ? <p className="course-status">일요일은 복습하는 날이에요. 지난 학습 문장을 다시 읽어보세요.</p> : null}
        {latest === COURSE_LENGTH ? <p className="course-status">24회 학습을 기록했어요. 아래에서 지난 학습을 볼 수 있어요.</p> : null}
        {!sunday && latest > 0 && latest < COURSE_LENGTH && !canStart ? <p className="course-status">오늘 학습을 저장했어요. 다음 학습일에 새 단어를 만나요.</p> : null}
        {latest > 0 ? (
          <label className="pack-unit">
            학습 기록 보기
            <select value={reviewDay ?? ''} onChange={event => setReviewDay(event.target.value ? Number(event.target.value) : undefined)}>
              <option value="">오늘 화면</option>
              {Object.keys(history).map(Number).sort((a, b) => b - a).map(number => (
                <option key={number} value={number}>{number}회 · {findCourseLesson(course, number)?.word}</option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
    </section>
  );
}

function BusinessProgress({ course, history, date }: { course: CourseId; history: CourseHistory; date: string }) {
  const [shareStatus, setShareStatus] = useState('');
  async function shareProgress() {
    const text = `English Loop · ${courseCatalog[course].title} ${done}일 달성 (진행률 ${progress}%)`;
    try {
      if (navigator.share) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
        setShareStatus('진도 요약을 복사했어요. 카카오톡에 붙여넣을 수 있어요.');
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        setShareStatus('지금은 공유할 수 없어요. 잠시 후 다시 시도해 주세요.');
      }
    }
  }
  const { done, planned, attendance, progress } = businessProgress(history, date);
  const message = done >= COURSE_LENGTH ? '24회 완주를 축하드려요!'
    : progress >= 75 ? `과정의 ${progress}%를 마쳤어요. 완주가 가까워요!`
    : progress >= 50 ? `벌써 ${done}일 달성했어요. 과정의 절반을 달성했어요!`
    : done === 2 ? '2일 달성했어요. 축하드려요!'
    : done === 1 ? '첫날 완료! 오늘 익힌 표현을 업무에서 한 번 써 보세요.'
    : done > 2 && attendance >= 90 ? `${done}일 달성했어요. 출석률 ${attendance}%, 꾸준히 이어가고 있어요!`
    : done > 2 ? `${done}일 달성했어요. 다시 시작한 하루도 진도에 쌓여요!`
    : '첫 영작을 교정받고 세 문장을 읽은 뒤 완료를 체크해 보세요.';
  return <section className="panel course-summary business-progress" aria-label="비즈니스 학습 진도">
    <strong role="status">{message}</strong>
    <div className="progress-line"><span>출석률 {planned ? `${attendance}% (${done}/${planned}일)` : '첫 학습 전'}</span><span>진행률 {progress}% ({done}/{COURSE_LENGTH}회)</span></div>
    <progress className="pack-meter" aria-label="본인 완료 진도" max={COURSE_LENGTH} value={done} />
    <p>첫 영작일부터 월~토를 기준으로 계산해요. 완료 체크마다 학습 포인트 1점 · 총 {done}점</p>
    {done > 0 ? <button type="button" className="secondary" onClick={() => void shareProgress()}>진도 요약 공유</button> : null}
    {shareStatus ? <p role="status">{shareStatus}</p> : null}
    <AiFollowup key={course} course={course} history={history} date={date} />
  </section>;
}

function AiFollowup({ course, history, date }: { course: CourseId; history: CourseHistory; date: string }) {
  const prompt = buildFollowupPrompt(course, history, date);
  const [edit, setEdit] = useState<string>();
  const [status, setStatus] = useState('');
  const draft = edit ?? prompt;
  if (!prompt) return null;
  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setStatus('복사했어요. 선택한 AI 채팅에 붙여넣어 복습을 시작하세요.');
    } catch {
      setStatus('자동 복사가 어려워요. 아래 글을 선택해 직접 복사해 주세요.');
    }
  }
  return <details className="panel course-summary ai-followup">
    <summary><strong>AI 복습 이어가기 · ChatGPT / Claude</strong></summary>
    <p>최근 6회 영작과 교정 기록을 살펴보고 다음 학습을 이어가요. 다른 AI에 자동 전송하지 않아요.</p>
    <label htmlFor="ai-followup-draft">공유할 복습 기록 (필요하면 개인정보나 업무 내용을 지우세요)</label>
    <textarea id="ai-followup-draft" className="writing-input" rows={8} value={draft} onChange={event => { setEdit(event.target.value); setStatus(''); }} />
    <button type="button" className="secondary" disabled={!draft.trim()} onClick={() => void copy()}>AI 복습 요청 복사</button>
    {edit !== undefined ? <button type="button" className="secondary" onClick={() => { setEdit(undefined); setStatus(''); }}>최신 기록으로 다시 만들기</button> : null}
    {status ? <p role="status">{status}</p> : null}
    <p><a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPT 열기</a> · <a href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">Claude 열기</a></p>
  </details>;
}

function SelfCheck({ saved, onComplete }: { saved: CourseRecord; onComplete: () => Promise<boolean> }) {
  const [busy, setBusy] = useState(false);
  return <div className="panel course-summary">
    <strong>스스로 학습 확인</strong>
    {saved.selfCheckedOn ? <p role="status">학습 완료 · {saved.selfCheckedOn}</p> : <>
      <p>교정 문장과 예문 2개를 소리 내어 읽었다면 완료를 눌러 주세요.</p>
      <button type="button" className="primary" disabled={busy} onClick={async () => {
        setBusy(true);
        try { await onComplete(); } finally { setBusy(false); }
      }}>읽고 학습 완료</button>
    </>}
  </div>;
}

function CourseWord({ course, lesson }: {
  course: CourseId;
  lesson: NonNullable<ReturnType<typeof findCourseLesson>>;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const audio = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => {
    const current = audio.current;
    audio.current = null;
    current?.pause();
  }, []);

  const sample = lessons.find(entry => entry.word === lesson.word);
  const businessDetails = isBusinessCourse(course) ? businessWordDetails[lesson.word] : undefined;

  const query = new URLSearchParams({ course, day: String(lesson.day), word: lesson.word });
  const source = sample ? `/audio/en-us/v1/${lesson.word}/word.mp3` : `/api/pronunciation?${query}`;
  useEffect(() => {
    preloadClip(source);
  }, [source]);

  function playWord() {
    audio.current?.pause();
    setLoading(true);
    setError('');
    const player = new Audio(clipUrl(source));
    audio.current = player;
    const fail = () => {
      if (audio.current !== player) return;
      setLoading(false);
      setError('단어 발음을 재생하지 못했어요. 잠시 후 다시 눌러 주세요.');
      audio.current = null;
    };
    player.addEventListener('error', fail, { once: true });
    void player.play().then(() => {
      if (audio.current === player) setLoading(false);
    }).catch(fail);
  }

  return <>
    <WordCard
      word={lesson.word}
      meaning={lesson.meaning}
      tag={course === 'exam' ? `수능 대비 데모 순위 · ${lesson.day}위` : `${courseCatalog[course].title} · ${lesson.day}회`}
      pronunciation={businessDetails?.pronunciation ?? sample?.pronunciation}
      related={businessDetails?.related ?? sample?.derivations}
      loading={loading}
      onPlay={playWord}
    />
    {error ? <p className="message error" role="alert">{error}</p> : null}
  </>;
}

function CourseWriting({ course, day, word, date, initialDraft, onSave, earnsRewards, selfStudy }: {
  course: CourseId;
  day: number;
  word: string;
  date: string;
  initialDraft?: string;
  onSave: Props['onSave'];
  selfStudy: boolean;
  earnsRewards: boolean;
}) {
  const [draft, setDraft] = useState(initialDraft ?? '');
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const sentence = draft.trim();
    if (!canRequestCorrection(sentence) || request.current) return;

    const controller = new AbortController();
    request.current = controller;
    setWorking(true);
    setError('');
    try {
      const response = await fetch('/api/correct', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course, day, sentence }),
      });
      const data = await response.json() as CourseFeedback & { error?: string };
      if (!response.ok) {
        setError(data.error || '교정 요청에 실패했어요. 다시 시도해 주세요.');
        return;
      }
      const saved = await onSave(day, { ...data, date, draft: sentence });
      if (!saved && !controller.signal.aborted) setError('교정 기록을 저장하지 못했어요. 다시 시도해 주세요.');
    } catch {
      if (!controller.signal.aborted) setError('연결을 확인하고 다시 시도해 주세요.');
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setWorking(false);
    }
  }

  return (
    <form className="panel course-writing" onSubmit={submit}>
      <div className="panel-top">
        <div>
          <label htmlFor="course-draft"><strong>{word}</strong>를 사용해 영어 문장을 만들어 보세요.</label>
          <p>{selfStudy ? '짧은 문장도 교정받을 수 있어요. 예문을 소리 내어 읽고 직접 완료를 체크하세요.' : earnsRewards ? '오늘의 단어를 포함한 영어 5단어 이상으로 교정을 받으면 하루 한 번 500원이 적립돼요.' : '짧은 영어 문장도 교정받을 수 있어요. 적립은 학생 별명으로 들어가면 할 수 있어요.'}</p>
        </div>
        <PenLine size={23} className="muted-icon" aria-hidden="true" />
      </div>
      <textarea
        id="course-draft"
        className="writing-input"
        lang="en"
        placeholder="영어 문장을 입력하세요"
        value={draft}
        onChange={event => setDraft(event.target.value)}
        maxLength={650}
        readOnly={working}
      />
      <span>영어 {englishWords(draft).length}단어 {selfStudy ? '' : ' · 적립 기준 5단어'}</span>
      <button className="primary" type="submit" disabled={working || !canRequestCorrection(draft)}>
        {working ? '교정과 예문을 만드는 중…' : 'AI 교정과 예문 받기'}
      </button>
      {error ? <p className="message error" role="alert">{error}</p> : null}
    </form>
  );
}

function CourseRecallPractice({ word, record, canOpenHint, selfStudy, onEvent }: {
  word?: string;
  record: CourseRecord;
  canOpenHint: boolean;
  selfStudy: boolean;
  onEvent: (event: RecallEvent) => Promise<boolean>;
}) {
  const [answer, setAnswer] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [incorrect, setIncorrect] = useState(false);
  const completed = Boolean(record.recall?.completedOn);
  const completionText = record.recall?.firstTryWithoutHelp
    ? '첫 시도에 도움 없이 맞혔어요.'
    : record.recall?.helpUsed ? '도움을 참고해 기준 문장을 완성했어요.' : '다시 써서 기준 문장을 완성했어요.';

  async function toggleHint() {
    if (showHint) { setShowHint(false); return; }
    if (await onEvent({ type: 'help' })) setShowHint(true);
  }

  return (
    <details className="course-recall">
      <summary>{completed ? '지난 문장 복습 · 확인 완료' : '지난 문장 1분 복습'}</summary>
      <div className="course-recall-body">
        <p id="recall-prompt">{record.corrected.korean}</p>
        {completed ? <p className="pack-mastered" role="status">{completionText}</p> : <>
          <textarea
            className="writing-input"
            lang="en"
            aria-label="지난 교정 문장 다시 쓰기"
            aria-describedby="recall-prompt"
            aria-invalid={incorrect || undefined}
            placeholder="한국어 뜻을 보고 지난 문장을 영어로 써 보세요"
            maxLength={650}
            value={answer}
            onChange={event => {
              setAnswer(event.target.value);
              setIncorrect(false);
            }}
          />
          <div className="memory-actions">
            {word && canOpenHint ? <button type="button" className="secondary" aria-expanded={showHint} aria-controls="recall-hint" onClick={() => void toggleHint()}>{selfStudy ? '힌트' : '힌트 · 첫 열람 시 100원 차감'}</button> : null}
            <button type="button" className="primary" disabled={!normalizeSentence(answer)} onClick={() => {
              const correct = normalizeSentence(answer) === normalizeSentence(record.corrected.english);
              onEvent({ type: 'check', correct });
              setIncorrect(!correct);
            }}>복습 채점</button>
          </div>
          {word && canOpenHint ? <p id="recall-hint" className="memory-reveal" lang="en" hidden={!showHint}>{word}</p> : null}
          {selfStudy ? <>
            <button type="button" className="secondary" aria-expanded={showAnswer} onClick={() => setShowAnswer(!showAnswer)}>{showAnswer ? '정답 닫기' : '정답 보기'}</button>
            {showAnswer ? <p className="memory-reveal" lang="en">{record.corrected.english}</p> : null}
          </> : <p className="course-comparison-hint">정답은 보호자 화면에서 확인할 수 있어요.</p>}
          {incorrect ? <p className="message error" role="status">기준 문장과 달라요. 문장 순서를 확인하고 다시 써 보세요.</p> : null}
        </>}
      </div>
    </details>
  );
}

function HighlightedSentence({ parts }: { parts: SentencePart[] }) {
  return <span lang="en">{parts.map((part, index) => part.changed
    ? <mark key={index}>{part.text}</mark>
    : <span key={index}>{part.text}</span>)}</span>;
}

function CourseSentences({ course, result }: { course: CourseId; result: CourseRecord }) {
  const { before, after } = compareSentences(result.draft, result.corrected.english);
  const hasChanges = before.some(part => part.changed) || after.some(part => part.changed);
  const labels = result.exampleFormat === 'course-context'
    ? course === 'exam' ? ['수능 구문 예문', '독해 문맥 예문']
      : isBusinessCourse(course) ? ['업무 이메일 예문', '회의에서 쓰는 예문']
      : ['핵심 구문 예문', '상황에 맞춘 예문']
    : ['추가 예문', '추가 예문'];
  const card = (label: string, sentence: StudySentence) => (
    <li key={label}>
      <span>{label}</span>
      <strong lang="en">{sentence.english}</strong>
      <p>{sentence.korean}</p>
    </li>
  );

  return (
    <section className="course-sentences" aria-labelledby="course-result">
      <div className="section-heading space-top"><span className="step-pill">STEP 03</span><h2 id="course-result">오늘의 3문장</h2></div>
      <ol>
        <li>
          <span>1. 내 문장 교정</span>
          <dl className="course-comparison">
            <div><dt>교정 전</dt><dd><HighlightedSentence parts={before} /></dd></div>
            <div><dt>교정 후</dt><dd><HighlightedSentence parts={after} /></dd></div>
          </dl>
          {hasChanges ? <p className="course-comparison-hint">색으로 표시한 부분이 바뀌었어요.</p> : null}
          <p>{result.corrected.korean}</p>
        </li>
        {card(`2. ${labels[0]}`, result.examples[0])}
        {card(`3. ${labels[1]}`, result.examples[1])}
      </ol>
      <p className="note">{result.explanation}</p>
      <p>{isBusinessCourse(course) ? '세 문장을 소리 내어 한 번씩 읽어 보세요.' : '세 문장을 보호자 앞에서 읽거나 외운 뒤 확인받으세요.'}</p>
      {result.review.length > 0 ? <>
        <h4>이번 주 보너스 복습</h4>
        <ol>{result.review.map((sentence, index) => card(`복습 ${index + 1}`, sentence))}</ol>
      </> : null}
    </section>
  );
}
