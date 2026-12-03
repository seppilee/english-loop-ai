import type { CourseHistory, CourseRecall, RecallEvent } from './course-learning';

export function findRecallDay(history: CourseHistory, date: string) {
  return Object.keys(history)
    .map(Number)
    .filter(day => history[day].date < date)
    .sort((a, b) => b - a)[0];
}

export function recordRecallEvent(recall: CourseRecall | undefined, event: RecallEvent, date: string): CourseRecall {
  const previous = recall ?? { attempts: 0, helpUsed: false };
  if (previous.completedOn) return previous;
  if (event.type === 'help') return previous.helpUsed ? previous : { ...previous, helpUsed: true };

  return {
    ...previous,
    attempts: previous.attempts + 1,
    firstTryWithoutHelp: previous.firstTryWithoutHelp ?? (event.correct && !previous.helpUsed),
    ...(event.correct ? { completedOn: date } : {}),
  };
}
