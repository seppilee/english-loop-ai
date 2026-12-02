'use client';

import { useEffect, useRef, useState } from 'react';
import { courseTitles, findCourseLesson, getCourseDay, type CourseFeedback, type CourseHistory, type CourseId, type CourseRecord, type StudySentence } from '@/lib/course-learning';

type Props = {
  course: CourseId;
  date: string;
  history: CourseHistory;
  onSave: (day: number, result: CourseRecord) => void;
};

export function SentenceCourse({ course, date, history, onSave }: Props) {
  const [reviewDay, setReviewDay] = useState<number>();
  const { latest, sunday, day, canStart } = getCourseDay(history, date);
  const activeDay = reviewDay ?? (canStart || latest === 0 ? day : latest);
  const lesson = findCourseLesson(course, activeDay);
  const saved = history[activeDay];
  const count = Object.values(history).reduce((sum, result) => sum + 1 + result.examples.length + result.review.length, 0);
  const progress = Object.keys(history).length;

  return (
    <section className="sentence-pack" aria-labelledby="course-title">
      <div className="section-heading"><h2 id="course-title">{courseTitles[course]}</h2></div>
      <div className="panel course-summary">
        <p>월~토 하루 한 단어 · 300회 학습 · 일요일 복습</p>
        <div className="progress-line"><span>교정 기록 {progress} / 300회</span><strong>{count.toLocaleString('ko-KR')} / 1,000문장</strong></div>
        <progress className="pack-meter" aria-label="과정 문장 진도" max={1000} value={count} />
        <p>매회 교정 1개와 예문 2개를 모아요. 여섯 번째 학습마다 복습 예문 2개가 추가돼요.</p>
        {sunday ? <p className="course-status">일요일은 복습하는 날이에요. 지난 학습 문장을 다시 읽어보세요.</p> : null}
        {latest === 300 ? <p className="course-status">300회 학습을 기록했어요. 아래에서 지난 학습을 볼 수 있어요.</p> : null}
        {!sunday && latest > 0 && latest < 300 && !canStart ? <p className="course-status">오늘 학습을 저장했어요. 다음 학습일에 새 단어를 만나요.</p> : null}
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
      {lesson && (
        <div className="panel course-lesson">
          <div className="pack-practice-heading">
            <strong>{lesson.day}회 학습</strong>
            <span>{course === 'exam' ? `자체 데모 순위 ${lesson.day}위` : '기초 회화 단어'}</span>
          </div>
          <h3 lang="en">{lesson.word}</h3>
          <p>{lesson.meaning}</p>

          {saved ? <CourseSentences result={saved} /> : (
            canStart && activeDay === day
              ? <CourseWriting key={day} course={course} day={day} word={lesson.word} date={date} onSave={onSave} />
              : <p>다음 학습일에 이 단어로 영작을 시작할 수 있어요.</p>
          )}
        </div>
      )}
    </section>
  );
}

function CourseWriting({ course, day, word, date, onSave }: {
  course: CourseId;
  day: number;
  word: string;
  date: string;
  onSave: Props['onSave'];
}) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const sentence = draft.trim();
    if (sentence.length < 5 || request.current) return;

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
      onSave(day, { ...data, date, draft: sentence });
    } catch {
      if (!controller.signal.aborted) setError('연결을 확인하고 다시 시도해 주세요.');
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setWorking(false);
    }
  }

  return (
    <form className="course-writing" onSubmit={submit}>
      <label htmlFor="course-draft"><strong>{word}</strong>를 사용해 나만의 영어 문장을 써 보세요.</label>
      <textarea
        id="course-draft"
        className="writing-input"
        lang="en"
        placeholder="여기에 영어 문장을 입력하세요"
        value={draft}
        onChange={event => setDraft(event.target.value)}
        maxLength={650}
        readOnly={working}
      />
      <button className="primary" type="submit" disabled={working || draft.trim().length < 5}>
        {working ? '교정과 예문을 만드는 중…' : 'AI 교정과 예문 받기'}
      </button>
      {error ? <p className="message error" role="alert">{error}</p> : null}
    </form>
  );
}

function CourseSentences({ result }: { result: CourseRecord }) {
  const card = (label: string, sentence: StudySentence) => (
    <li key={label}>
      <span>{label}</span>
      <strong lang="en">{sentence.english}</strong>
      <p>{sentence.korean}</p>
    </li>
  );

  return (
    <section className="course-sentences" aria-labelledby="course-result">
      <h4 id="course-result">오늘의 3문장</h4>
      <p className="course-draft"><span>내가 쓴 문장</span><br/><span lang="en">{result.draft}</span></p>
      <ol>
        {card('1. 내 문장 교정', result.corrected)}
        {card('2. 추가 예문', result.examples[0])}
        {card('3. 추가 예문', result.examples[1])}
      </ol>
      <p className="note">{result.explanation}</p>
      {result.review.length > 0 ? <>
        <h4>이번 주 보너스 복습</h4>
        <ol>{result.review.map((sentence, index) => card(`복습 ${index + 1}`, sentence))}</ol>
      </> : null}
    </section>
  );
}
