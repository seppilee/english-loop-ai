import assert from 'node:assert/strict';
import { test } from 'node:test';
import { safeExplanation } from '../lib/explanation';
import { allowRequest } from '../lib/rate-limit';
import { parseTutorRequest } from '../lib/tutor';

test('부호만 바뀌면 없는 수정을 설명하지 않는다', () => {
  const out = safeExplanation('I will send the agenda', 'I will send the agenda.', 'I added a comma.');
  assert.match(out, /문장 부호/);
});

test('영어 설명은 노출하지 않고 한국어 설명은 유지한다', () => {
  assert.match(safeExplanation('He go', 'He goes', 'Added -es.'), /비교/);
  assert.equal(safeExplanation('He go', 'He goes', '3인칭 단수라 goes입니다.'), '3인칭 단수라 goes입니다.');
});

test('분당 호출 제한 후 다시 허용', () => {
  for (let i = 0; i < 6; i++) assert.equal(allowRequest('a', 1000), true);
  assert.equal(allowRequest('a', 1000), false);
  assert.equal(allowRequest('a', 62_000), true);
});

test('튜터 요청은 형식과 횟수를 검사한다', () => {
  const base = { course: 'business', day: 1, sentence: 'I go.', corrected: 'I went.' };
  const ask = { role: 'user', content: '왜요?' };
  assert.ok(parseTutorRequest({ ...base, messages: [ask] }));
  assert.equal(parseTutorRequest({ ...base, messages: [] }), null);
  assert.equal(parseTutorRequest({ ...base, messages: [{ role: 'system', content: 'x' }] }), null);
  const long = Array.from({ length: 13 }, (_, i) => (i % 2 ? { role: 'assistant', content: 'a' } : ask));
  assert.equal(parseTutorRequest({ ...base, messages: long }), null);
});
