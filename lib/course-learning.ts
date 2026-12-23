import { courseWords } from './course-words';

import { COURSE_LENGTH, type CourseId } from './course-catalog';
export { isCourseId, type CourseId } from './course-catalog';
export type StudySentence = { english: string; korean: string };
export type CourseFeedback = {
  corrected: StudySentence;
  explanation: string;
  examples: [StudySentence, StudySentence];
  review: [] | [StudySentence, StudySentence];
  exampleFormat?: 'course-context';
};
export type CourseRecall = {
  attempts: number;
  helpUsed: boolean;
  firstTryWithoutHelp?: boolean;
  completedOn?: string;
};
export type RecallEvent = { type: 'help' } | { type: 'check'; correct: boolean };
export type CourseRecord = CourseFeedback & { date: string; draft: string; selfCheckedOn?: string; recall?: CourseRecall };
export type CourseHistory = Record<number, CourseRecord>;

export function findCourseLesson(course: CourseId, day: number) {
  if (!Number.isInteger(day) || day < 1) return undefined;
  const entry = courseWords[course][day - 1];
  if (!entry) return undefined;
  const reviewWords = day % 6 === 0 ? [courseWords[course][day - 6], courseWords[course][day - 4]] : [];
  return { ...entry, reviewWords };
}

export function getCourseDay(history: CourseHistory, date: string) {
  const lessons = Object.entries(history);
  const latest = lessons.reduce((maximum, [day]) => Math.max(maximum, Number(day)), 0);
  const dateTime = new Date(date + 'T00:00:00Z');
  const sunday = dateTime.getUTCDay() === 0;
  const doneToday = latest > 0 && history[latest].date === date;
  return { latest, sunday, day: latest + 1, canStart: !sunday && !doneToday && latest < COURSE_LENGTH };
}

// 월~토 6회 분량의 미리보기. 학습 기록이나 보상에는 영향을 주지 않는다.
export function upcomingCourseLessons(course: CourseId, currentDay: number) {
  const upcoming = [];
  for (let day = currentDay + 1; day <= Math.min(currentDay + 6, COURSE_LENGTH); day++) {
    const lesson = findCourseLesson(course, day);
    if (lesson) upcoming.push(lesson);
  }
  return upcoming;
}
