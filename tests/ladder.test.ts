import {test} from 'node:test';
import assert from 'node:assert/strict';
import {allLadderLessons,ladderSections,cinemaSection,movieSections,publicMovieSections} from '../lib/ladder-data';
test('50 additional vocabulary lessons in five named groups and 3 public movie themes with unique audio',()=>{
  assert.equal(ladderSections.length,5);
  for(const group of ladderSections){assert.equal(group.lessons.length,10);for(const l of group.lessons){assert.equal(l.steps.length,6);assert.ok(l.steps.every(s=>s.english.includes(l.word)&&s.korean));}}
  assert.equal(publicMovieSections.length,3);
  assert.equal(new Set(publicMovieSections.flatMap(s=>s.lessons.map(l=>l.id))).size,28);
  assert.equal(cinemaSection.lessons.length,10);
  const latest=publicMovieSections[2];
  assert.equal(latest.id,"office-romance");
  assert.equal(new Set(latest.lessons.map(l=>l.word.toLowerCase())).size,10);
  const prior=new Set(movieSections.slice(0,-1).flatMap(s=>s.lessons.map(l=>l.id)));
  assert.ok(latest.lessons.every(l=>!prior.has(l.id)));
  assert.ok(cinemaSection.lessons.every(l=>l.steps.length===3));
  for(const section of movieSections)assert.equal(section.lessons.length,10);
  assert.equal(new Set(allLadderLessons.map(l=>l.id)).size,85);
  assert.equal(allLadderLessons.length,85);
});

import {ladderDetails} from '../lib/ladder-detail';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
test('every new lesson has all required static MP3 clips',()=>{
  let count=0;
  for(const lesson of allLadderLessons)for(const label of ['word',...lesson.steps.map((_,i)=>String(i+1)),...(ladderDetails[lesson.id]?['example','correct']:[])]){
    const bytes=readFileSync(join(process.cwd(),'public','audio','ladder','v1',lesson.id,label+'.mp3'));
    assert.ok(bytes.length>1000,`${lesson.id}/${label}`);
    assert.ok(bytes.subarray(0,3).toString()==='ID3'||bytes[0]===0xff,`${lesson.id}/${label} MP3 header`);
    count++;
  }
  assert.equal(count,590);
});

test('all 50 original word lessons have editorial pronunciation, usage, collocations, contrast, family, example and correction',()=>{
  const words=ladderSections.flatMap(s=>s.lessons);
  assert.equal(Object.keys(ladderDetails).length,50);
  for(const l of words){const d=ladderDetails[l.id];assert.ok(d,l.id);assert.equal(d.partners.length,3);assert.ok(Object.values(d).every(Boolean),l.id);assert.ok(d.ipa.startsWith('/')&&d.ipa.endsWith('/'));assert.notEqual(d.mistake,d.correction);}
  assert.ok(movieSections.flatMap(s=>s.lessons).every(l=>!ladderDetails[l.id]));
});
