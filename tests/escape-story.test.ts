import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { allWords, clips, door, plain, rooms } from '../lib/escape-story';

test('이야기의 음성 파일과 원문 목록이 일치한다', () => {
  const files = readdirSync('public/audio/story/v1/escape').sort();
  assert.deepEqual(files, Object.keys(clips()).map(id => `${id}.mp3`).sort());
});

test('이야기 표현은 15개이고 저마다 본문에 표시되어 있다', () => {
  assert.equal(new Set(allWords.map(w => w.word)).size, 15);
  for (const place of [...rooms, door]) {
    const marked = place.lines.flatMap(l => l.en.match(/\*.+?\*/g) || []);
    assert.equal(marked.length, place.words.length, place.name);
  }
  for (const text of Object.values(clips())) assert.equal(text, plain(text));
});

test('암호는 방에서 찾은 숫자를 단서의 순서로 놓은 것이다', () => {
  const digit = (thing: string) => rooms.find(r => r.options[r.answer].en === thing)!.digit;
  assert.equal(door.code, ['a piano', 'a clock', 'a hole', 'a candle'].map(digit).join(''));
  for (const room of rooms) assert.equal(room.tiles.length, 4, room.name);
});
