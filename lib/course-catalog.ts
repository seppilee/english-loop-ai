export const courseCatalog = {
  middle1: { title: '중1 영어', description: '학교와 일상에서 쓰는 짧은 문장' },
  middle2: { title: '중2 영어', description: '경험과 계획을 설명하는 문장' },
  middle3: { title: '중3 영어', description: '이유와 의견을 연결하는 문장' },
  high1: { title: '고1 영어', description: '내신 기본 구문과 주제 어휘' },
  high2: { title: '고2 영어', description: '비교·추론에 쓰는 독해 어휘' },
  exam: { title: '수능 영어', description: '수능 대비 자체 데모 우선순위 어휘' },
  'business-basic': { title: '비즈니스 초급', description: '인사, 일정, 요청에 쓰는 짧은 표현' },
  business: { title: '비즈니스 중급', description: '회의·협상·프로젝트에서 쓰는 표현' },
  'business-advanced': { title: '비즈니스 고급', description: '계약·재무·프로젝트 리스크를 설명하는 표현' },
} as const;

export type CourseId = keyof typeof courseCatalog;
export const COURSE_LENGTH = 24;
export const COURSE_SENTENCES = COURSE_LENGTH * 3 + (COURSE_LENGTH / 6) * 2;
export const courseIds = Object.keys(courseCatalog) as CourseId[];

export function isCourseId(value: unknown): value is CourseId {
  return typeof value === 'string' && Object.hasOwn(courseCatalog, value);
}

export function courseHistoryKey(course: CourseId) {
  return course === 'business' ? 'business-intermediate' : course;
}

export function isBusinessCourse(course: CourseId) {
  return course === 'business-basic' || course === 'business' || course === 'business-advanced';
}
