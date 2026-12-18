export const CATCH_UP_DAYS = 5;
const DAY = 86_400_000;

function dateMs(date: string) {
  const ms = /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(date + 'T00:00:00Z') : NaN;
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === date ? ms : NaN;
}

export function recentPracticeDates(today: string) {
  const ms = dateMs(today);
  return Number.isFinite(ms)
    ? Array.from({ length: CATCH_UP_DAYS }, (_, i) => new Date(ms - i * DAY).toISOString().slice(0, 10))
    : [];
}

export function practiceMode(today: string, target: string, completed: boolean) {
  const age = (dateMs(today) - dateMs(target)) / DAY;
  if (!Number.isFinite(age) || age < 0) return 'unavailable';
  if (completed || age >= CATCH_UP_DAYS) return 'review';
  return 'catch-up';
}
