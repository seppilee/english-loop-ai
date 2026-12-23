import { test } from 'node:test';
import { buildFollowupPrompt } from '../lib/ai-followup';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { addHint, canRequestCorrection, earnedForDay, englishWords, hintCost, qualifiesForWriting } from '../lib/study-rewards';
import { lessonFor, lessons, normalizeSentence, todayKst } from '../lib/lesson';
import { findCourseLesson, getCourseDay, upcomingCourseLessons, type CourseHistory } from '../lib/course-learning';
import { COURSE_LENGTH, courseHistoryKey, courseIds, isBusinessCourse, isCourseId } from '../lib/course-catalog';
import { findRecallDay, recordRecallEvent } from '../lib/course-recall';
import { businessProgress } from '../lib/business-study';
import { compareSentences } from '../lib/sentence-diff';

const rec = (date: string, extra: object = {}) => ({ date, draft: 'x', corrected: { english: 'x', korean: 'x' }, explanation: '', examples: [], review: [], ...extra }) as never;

test('적립: 읽기 500, 암기 1500, 영작 500, 힌트 -100(중복 제외)', () => {
  assert.equal(earnedForDay(undefined), 0);
  assert.equal(earnedForDay({ reading: true, memory: true, writingAward: true }), 2500);
  const day = addHint(addHint({ reading: true } as { reading: boolean; hintIds?: string[] }, 'a'), 'a');
  assert.equal(hintCost(day), 100);
  assert.equal(earnedForDay(day), 400);
});

test('영작 적립 조건: 5단어 이상 + 대상 단어 변형', () => {
  assert.equal(qualifiesForWriting('I perceive the world differently', 'perceive'), true);
  assert.equal(qualifiesForWriting('She is perceiving a big change', 'perceive'), true);
  assert.equal(qualifiesForWriting('I perceive it', 'perceive'), false);
  assert.equal(qualifiesForWriting('I like apples very much', 'perceive'), false);
  assert.equal(qualifiesForWriting('Please follow up with the client', 'follow up'), true);
});

test('교정 요청 입력 제한', () => {
  assert.equal(canRequestCorrection(''), false);
  assert.equal(canRequestCorrection('한글만 입력'), false);
  assert.equal(canRequestCorrection('a'.repeat(651)), false);
  assert.equal(canRequestCorrection('I am here.'), true);
  assert.deepEqual(englishWords("Don't stop"), ["don't", 'stop']);
});

test('암기 비교는 대소문자·문장부호를 무시', () => {
  assert.equal(normalizeSentence('  People perceive,  it. '), normalizeSentence('people perceive it'));
});

test('과정 일차: 하루 1회, 일요일 휴식, 24회 종료', () => {
  assert.deepEqual(getCourseDay({}, '2026-12-05'), { latest: 0, sunday: false, day: 1, canStart: true });
  assert.equal(getCourseDay({}, '2026-12-06').canStart, false);
  assert.equal(getCourseDay({ 1: rec('2026-12-05') }, '2026-12-05').canStart, false);
  assert.equal(getCourseDay({ 1: rec('2026-12-05') }, '2026-12-07').day, 2);
  assert.equal(getCourseDay({ 24: rec('2026-12-05') }, '2026-12-07').canStart, false);
});

test('복습: 가장 최근 과거 회차, 완료 후 변경 없음', () => {
  const history: CourseHistory = { 1: rec('2026-12-01'), 2: rec('2026-12-02'), 3: rec('2026-12-05') };
  assert.equal(findRecallDay(history, '2026-12-05'), 2);
  const helped = recordRecallEvent(undefined, { type: 'help' }, '2026-12-05');
  const done = recordRecallEvent(helped, { type: 'check', correct: true }, '2026-12-05');
  assert.equal(done.firstTryWithoutHelp, false);
  assert.equal(done.completedOn, '2026-12-05');
  assert.equal(recordRecallEvent(done, { type: 'check', correct: false }, '2026-12-06'), done);
});

test('비즈니스 출석률은 일요일 제외', () => {
  const p = businessProgress({ 1: rec('2026-12-05', { selfCheckedOn: '2026-12-05' }) }, '2026-12-07');
  assert.deepEqual([p.done, p.planned, p.attendance, p.progress], [1, 2, 50, 4]);
});

test('교정 전후 비교는 바뀐 토큰만 표시', () => {
  const { after } = compareSentences('He go home.', 'He goes home.');
  assert.deepEqual(after.filter(part => part.changed).map(part => part.text), ['goes']);
});

test('모든 과정 24회 단어 존재, 6회마다 복습 2개, 과정 내 중복 없음', () => {
  for (const id of courseIds) {
    const words = new Set<string>();
    for (let day = 1; day <= COURSE_LENGTH; day++) {
      const lesson = findCourseLesson(id, day);
      assert.ok(lesson?.word && lesson.meaning, `${id} ${day}`);
      assert.equal(lesson.reviewWords.length, day % 6 === 0 ? 2 : 0);
      words.add(lesson.word);
    }
    assert.equal(words.size, COURSE_LENGTH, id);
  }
  assert.equal(courseHistoryKey('business'), 'business-intermediate');
  assert.equal(isBusinessCourse('exam'), false);
  assert.equal(isCourseId('toString'), false);
});

test('모든 과정 단어의 음원이 실제 파일 범위 안에 있음', () => {
  const index = JSON.parse(readFileSync('assets/course-audio/index.json', 'utf8')) as Record<string, Record<string, number[]>>;
  const missing: string[] = [];
  for (const id of courseIds) for (let day = 1; day <= COURSE_LENGTH; day++) {
    const { word } = findCourseLesson(id, day)!;
    if (lessons.some(lesson => lesson.word === word)) continue; // 샘플 단어는 public 음원을 쓴다.
    const bank = ['month', 'exam', 'business'].find(name => Object.hasOwn(index[name], word));
    if (!bank) { missing.push(word); continue; }
    const [group, offset, length] = index[bank][word];
    assert.ok(length > 0 && offset + length <= statSync(`assets/course-audio/${bank}-${group}.bin`).size, word);
  }
  assert.deepEqual(missing, []);
});

test('샘플 단어 음원 20개 존재', () => {
  for (const { word } of lessons) for (const clip of ['word', '1', '2', '3'])
    assert.ok(existsSync(`public/audio/en-us/v1/${word}/${clip}.mp3`), `${word}/${clip}`);
});

test('오늘의 단어는 날짜가 바뀌면 바뀌어야 함', () => {
  assert.match(todayKst(), /^\d{4}-\d{2}-\d{2}$/);
  assert.notEqual(lessonFor('2026-12-07').word, lessonFor('2026-12-08').word);
});

test('비즈니스 과정 다음 일주일 미리보기는 6회, 끝에서 잘리고 학습 잠금을 변경하지 않음', () => {
  const history: CourseHistory = { 1: rec('2026-12-23', { selfCheckedOn: '2026-12-23' }) };
  const before = JSON.stringify(history);
  const course = 'business-advanced';
  assert.deepEqual(upcomingCourseLessons(course, 1).map(x => x.day), [2, 3, 4, 5, 6, 7]);
  assert.deepEqual(upcomingCourseLessons(course, 22).map(x => x.day), [23, 24]);
  assert.deepEqual(upcomingCourseLessons(course, 24), []);
  assert.equal(JSON.stringify(history), before);
  assert.equal(getCourseDay(history, '2026-12-23').canStart, false);
});

test('AI 팔로업은 성인 비즈니스 최근 기록만, 완료 상태와 날짜를 구분하며 기록을 바꾸지 않는다', () => {
  const history: CourseHistory = {};
  for (let day = 1; day <= 8; day++) history[day] = rec('2026-12-' + String(10 + day), { draft: 'Draft ' + day, ...(day === 7 ? { selfCheckedOn: '2026-12-17' } : {}) });
  history[9] = rec('2026-12-30');
  const snapshot = JSON.stringify(history);
  const result = buildFollowupPrompt('business-advanced', history, '2026-12-23');
  assert.ok(result.includes('내 영작: Draft 3'));
  assert.ok(result.includes('내 영작: Draft 8'));
  assert.ok(!result.includes('내 영작: Draft 1'));
  assert.ok(!result.includes('2026-12-30'));
  assert.ok(result.includes('읽기 확인 전'));
  assert.ok(result.includes('완료 (2026-12-17)'));
  assert.ok(result.includes('margin'));
  assert.equal(buildFollowupPrompt('high2', history, '2026-12-23'), '');
  assert.equal(buildFollowupPrompt('business-advanced', {}, '2026-12-23'), '');
  assert.equal(JSON.stringify(history), snapshot);
});
