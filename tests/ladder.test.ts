import {test} from 'node:test';
import assert from 'node:assert/strict';
import {allLadderLessons,ladderSections,cinemaSection,movieSections,publicMovieSections} from '../lib/ladder-data';
test('50 additional vocabulary lessons in five named groups and 3 movie themes with unique audio',()=>{
  assert.equal(ladderSections.length,5);
  for(const group of ladderSections){assert.equal(group.lessons.length,10);for(const l of group.lessons){assert.equal(l.steps.length,6);assert.ok(l.steps.every(s=>s.english.includes(l.word)&&s.korean));}}
  assert.equal(publicMovieSections.length,2);
  assert.equal(new Set(publicMovieSections.flatMap(s=>s.lessons.map(l=>l.id))).size,18);
  assert.equal(cinemaSection.lessons.length,10);
  assert.ok(cinemaSection.lessons.every(l=>l.steps.length===3));
  for(const section of movieSections)assert.equal(section.lessons.length,10);
  assert.equal(new Set(allLadderLessons.map(l=>l.id)).size,75);
  assert.equal(allLadderLessons.length,75);
});

import {readFileSync} from 'node:fs';
import {join} from 'node:path';
test('every new lesson has all required static MP3 clips',()=>{
  let count=0;
  for(const lesson of allLadderLessons)for(const label of ['word',...lesson.steps.map((_,i)=>String(i+1))]){
    const bytes=readFileSync(join(process.cwd(),'public','audio','ladder','v1',lesson.id,label+'.mp3'));
    assert.ok(bytes.length>1000,`${lesson.id}/${label}`);
    assert.ok(bytes.subarray(0,3).toString()==='ID3'||bytes[0]===0xff,`${lesson.id}/${label} MP3 header`);
    count++;
  }
  assert.equal(count,450);
});
