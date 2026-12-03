export const studentThemes = {
  indigo: '클래식 인디고',
  ocean: '깊은 바다',
  forest: '초록 숲',
  mint: '민트 라임',
  violet: '보랏빛 저녁',
  berry: '라즈베리',
  sunset: '오렌지 노을',
  gold: '따뜻한 골드',
  slate: '블루 그레이',
  night: '밤하늘',
} as const;

export type StudentTheme = keyof typeof studentThemes;

export function isStudentTheme(value: unknown): value is StudentTheme {
  return typeof value === 'string' && Object.hasOwn(studentThemes, value);
}
