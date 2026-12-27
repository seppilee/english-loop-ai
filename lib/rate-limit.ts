const hits = new Map<string, number[]>();
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

/** 서버 인스턴스별 메모리 제한. 1차 방어선이며 전체 사용량 상한은 아니다. */
export function allowRequest(key: string, now = Date.now(), perMinute = 6, perDay = 60) {
  const recent = (hits.get(key) ?? []).filter(time => now - time < DAY);
  if (recent.length >= perDay || recent.filter(time => now - time < MINUTE).length >= perMinute) return false;
  if (hits.size >= 5000 && !hits.has(key)) hits.delete(hits.keys().next().value as string);
  hits.set(key, [...recent, now]);
  return true;
}
