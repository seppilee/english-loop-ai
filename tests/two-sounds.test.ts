import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { plain, twoSoundClips, twoSoundWords } from '../lib/two-sounds';
import { allLadderLessons } from '../lib/ladder-data';
import { vocabularyLessons } from '../lib/vocabulary-lessons';
import surpriseWords from '../lib/surprise-words.json';

test('ten two-sound words that no other word lesson already teaches', () => {
  const taught = new Set(['protest', ...surpriseWords.map(x => x.word), ...vocabularyLessons.map(x => x.word), ...allLadderLessons.map(x => x.word)]);
  assert.equal(new Set(twoSoundWords.map(x => x.word)).size, 10);
  for (const { word } of twoSoundWords) assert.ok(!taught.has(word), word);
});

test('every sentence tags the sound it teaches, and every clip exists', () => {
  const tags = (text: string, word: string) => [...text.matchAll(new RegExp(`\\b${word}@([ab])`, 'gi'))].map(m => m[1]).sort().join('');
  for (const { word, sounds, twist, quiz } of twoSoundWords) {
    assert.notEqual(sounds[0].ipa, sounds[1].ipa);
    assert.equal(tags(sounds[0].english, word), 'a', word);
    assert.equal(tags(sounds[1].english, word), 'b', word);
    assert.equal(tags(twist.english, word), 'ab', word);
    assert.equal(tags(quiz.english, word), quiz.answer, word);
    for (const text of [sounds[0].english, sounds[1].english, twist.english, quiz.english]) assert.doesNotMatch(plain(text), /@/);
    for (const clip of twoSoundClips) {
      const bytes = readFileSync(`public/audio/two-sounds/v1/${word}/${clip}.mp3`);
      assert.ok(bytes.length > 1000 && (bytes[0] === 0xff || bytes.subarray(0, 3).toString() === 'ID3'), `${word}/${clip}`);
    }
  }
});
