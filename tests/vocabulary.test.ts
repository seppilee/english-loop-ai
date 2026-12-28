import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { vocabularyLessons } from '../lib/vocabulary-lessons';
import { render } from '../scripts/vocabulary/build.mjs';
import { clips, lessons } from '../scripts/vocabulary/lessons.mjs';

test('단어 레슨 페이지가 원본과 같고 홈 목록과 일치한다', () => {
  assert.deepEqual(vocabularyLessons.map(l => [l.no, l.word]), lessons.map(l => [l.no, l.word]));
  for (const lesson of lessons) {
    const page = readFileSync(`public/vocabulary/${lesson.word}.html`, 'utf8');
    assert.equal(page, render(lesson), `${lesson.word}: npm run vocabulary`);
    assert.doesNotMatch(page, /@[nv]\b|undefined/, lesson.word);
  }
});

test('단어 레슨마다 음성 15개와 연습문제 18개가 있다', () => {
  for (const lesson of lessons) {
    const names = Object.keys(clips(lesson));
    assert.equal(names.length, 15);
    for (const name of names) assert.ok(existsSync(`public/audio/vocabulary/v1/${lesson.word}/${name}.mp3`), `${lesson.word}/${name}`);
    assert.equal(lesson.pick.length + lesson.write.length, 18);
    for (const [question, options, answer] of lesson.pick as [string, string[], number][]) assert.ok(options[answer], question);
  }
});
