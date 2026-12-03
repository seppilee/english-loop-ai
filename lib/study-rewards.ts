export const reward = { writing: 500, reading: 500, memory: 1500, hint: 100 } as const;

export type MissionAward = 'reading' | 'memory';

export type RewardDay = {
  reading?: boolean;
  memory?: boolean;
  writingAward?: boolean;
  tomorrow?: boolean; // Keep past preview-writing credits in existing balances.
  hintIds?: string[];
};

export function hintCost(day?: RewardDay) {
  return new Set(day?.hintIds ?? []).size * reward.hint;
}

export function earnedForDay(day?: RewardDay) {
  return (day?.reading ? reward.reading : 0)
    + (day?.memory ? reward.memory : 0)
    + (day?.writingAward ? reward.writing : 0)
    + (day?.tomorrow ? 500 : 0)
    - hintCost(day);
}

export function englishWords(value: string) {
  return value.toLowerCase().match(/[a-z]+(?:['’][a-z]+)*/g) ?? [];
}

export function canRequestCorrection(sentence: string) {
  const draft = sentence.trim();
  return draft.length <= 650 && englishWords(draft).length > 0;
}

export function qualifiesForWriting(sentence: string, targetWord: string) {
  const words = englishWords(sentence);
  const target = englishWords(targetWord);
  const [root, ...rest] = target;
  if (words.length < 5 || !root) return false;

  const stem = root.endsWith('e') ? root.slice(0, -1) : root;
  const plural = root.endsWith('y') ? root.slice(0, -1) + 'ies' : root + 's';
  const forms = new Set([root, plural, root + 'es', stem + 'ing', root.endsWith('e') ? root + 'd' : root + 'ed']);
  return words.some((word, index) => forms.has(word) && rest.every((part, i) => words[index + i + 1] === part));
}

export function addHint<T extends RewardDay>(day: T, id: string): T {
  if (day.hintIds?.includes(id)) return day;
  return { ...day, hintIds: [...(day.hintIds ?? []), id] };
}
