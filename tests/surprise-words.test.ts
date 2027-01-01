import test from 'node:test';
import assert from 'node:assert/strict';
import words from '../lib/surprise-words.json';

test('100 distinct everyday surprise cards in ten balanced themes', () => {
  assert.equal(words.length, 100);
  assert.equal(new Set(words.map(x => x.word)).size, 100);
  const groups = new Map<string,number>();
  for (const card of words) {
    groups.set(card.category,(groups.get(card.category)??0)+1);
    assert.match(card.word,/^[a-z]+$/);
    assert.equal(card.meanings.length,2);
    assert.notEqual(card.meanings[0].meaning,card.meanings[1].meaning);
    for(const sense of card.meanings) {
      assert.ok(sense.english.trim() && sense.korean.trim() && sense.meaning.trim());
      assert.match(sense.korean,/[가-힣]/);
    }
    assert.equal(card.reference,'https://dictionary.cambridge.org/dictionary/english/'+card.word);
  }
  assert.equal(groups.size,10);
  assert.ok([...groups.values()].every(n=>n===10));
});
