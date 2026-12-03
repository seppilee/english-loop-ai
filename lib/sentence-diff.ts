export type SentencePart = { text: string; changed: boolean };

function tokenize(value: string) {
  const parts = value.match(/\s+|[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*|[^\s]/g) ?? [];
  const tokens = parts.map((text, index) => ({ text, index })).filter(({ text }) => text.trim());
  return { parts, tokens };
}

export function compareSentences(original: string, corrected: string) {
  const before = tokenize(original);
  const after = tokenize(corrected);
  const columns = after.tokens.length + 1;
  const lengths = new Uint16Array((before.tokens.length + 1) * columns);
  const beforeMatched = new Set<number>();
  const afterMatched = new Set<number>();

  for (let i = before.tokens.length - 1; i >= 0; i--) {
    for (let j = after.tokens.length - 1; j >= 0; j--) {
      const cell = i * columns + j;
      lengths[cell] = before.tokens[i].text === after.tokens[j].text
        ? lengths[cell + columns + 1] + 1
        : Math.max(lengths[cell + columns], lengths[cell + 1]);
    }
  }

  let i = 0;
  let j = 0;
  while (i < before.tokens.length && j < after.tokens.length) {
    const left = before.tokens[i];
    const right = after.tokens[j];
    if (left.text === right.text) {
      beforeMatched.add(left.index);
      afterMatched.add(right.index);
      i++;
      j++;
    } else if (lengths[(i + 1) * columns + j] >= lengths[i * columns + j + 1]) {
      i++;
    } else {
      j++;
    }
  }

  const mark = (parts: string[], matched: Set<number>): SentencePart[] =>
    parts.map((text, index) => ({ text, changed: Boolean(text.trim()) && !matched.has(index) }));

  return { before: mark(before.parts, beforeMatched), after: mark(after.parts, afterMatched) };
}
