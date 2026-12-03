import { courseWords } from './course-words';

export type CourseId = keyof typeof courseWords;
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
export type CourseRecord = CourseFeedback & { date: string; draft: string; recall?: CourseRecall };
export type CourseHistory = Record<number, CourseRecord>;

export const courseTitles: Record<CourseId, string> = {
  exam: '수능 영어 1,000문장 도전',
  business: '중급 비즈니스 1,000문장 도전',
};

export function isCourseId(value: unknown): value is CourseId {
  return value === 'exam' || value === 'business';
}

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
  return { latest, sunday, day: latest + 1, canStart: !sunday && !doneToday && latest < 300 };
}
