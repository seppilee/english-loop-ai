import {movieDetails,newMovieSections} from '../lib/movie-learning';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {allLadderLessons,ladderSections,cinemaSection,movieSections,publicMovieSections} from '../lib/ladder-data';
test('50 additional vocabulary lessons in five named groups and 7 public movie themes with unique audio',()=>{
  assert.equal(ladderSections.length,5);
  for(const group of ladderSections){assert.equal(group.lessons.length,10);for(const l of group.lessons){assert.equal(l.steps.length,6);assert.ok(l.steps.every(s=>s.english.includes(l.word)&&s.korean));}}
  assert.equal(publicMovieSections.length,7);
  assert.equal(new Set(publicMovieSections.flatMap(s=>s.lessons.map(l=>l.id))).size,68);
  assert.equal(cinemaSection.lessons.length,10);
  const latest=publicMovieSections[2];
  assert.equal(latest.id,"office-romance");
  assert.equal(new Set(latest.lessons.map(l=>l.word.toLowerCase())).size,10);
  const prior=new Set(movieSections.slice(0,3).flatMap(s=>s.lessons.map(l=>l.id)));
  assert.ok(latest.lessons.every(l=>!prior.has(l.id)));
  assert.ok(cinemaSection.lessons.every(l=>l.steps.length===3));
  for(const section of movieSections)assert.equal(section.lessons.length,10);
  assert.equal(new Set(allLadderLessons.map(l=>l.id)).size,125);
  assert.equal(allLadderLessons.length,125);
});

import {ladderDetails} from '../lib/ladder-detail';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
test('every new lesson has all required static MP3 clips',()=>{
  let count=0;
  for(const lesson of allLadderLessons)for(const label of ['word',...lesson.steps.map((_,i)=>String(i+1)),...(ladderDetails[lesson.id]?['example','correct']:[]),...(movieDetails[lesson.id]?['example']:[])]){
    const bytes=readFileSync(join(process.cwd(),'public','audio','ladder','v1',lesson.id,label+'.mp3'));
    assert.ok(bytes.length>1000,`${lesson.id}/${label}`);
    assert.ok(bytes.subarray(0,3).toString()==='ID3'||bytes[0]===0xff,`${lesson.id}/${label} MP3 header`);
    count++;
  }
  assert.equal(count,830);
});

test('all 50 original word lessons have editorial pronunciation, usage, collocations, contrast, family, example and correction',()=>{
  const words=ladderSections.flatMap(s=>s.lessons);
  assert.equal(Object.keys(ladderDetails).length,50);
  for(const l of words){const d=ladderDetails[l.id];assert.ok(d,l.id);assert.equal(d.partners.length,3);assert.ok(Object.values(d).every(Boolean),l.id);assert.ok(d.ipa.startsWith('/')&&d.ipa.endsWith('/'));assert.notEqual(d.mistake,d.correction);}
  assert.ok(movieSections.flatMap(s=>s.lessons).every(l=>!ladderDetails[l.id]));
});

test('four new movies: 40 distinct expressions, rich context, four steps, paired dialogue and original application examples',()=>{
  assert.equal(newMovieSections.length,4);
  const old=new Set(movieSections.slice(0,4).flatMap(s=>s.lessons.map(l=>l.word.toLowerCase().replace(/[^a-z0-9]/g,''))));
  const found=new Set<string>();
  for(const film of newMovieSections){
    assert.equal(film.lessons.length,10);assert.ok(film.source?.includes('netflix.com/'));assert.ok(film.theme);
    for(const lesson of film.lessons){
      const normalized=lesson.word.toLowerCase().replace(/[^a-z0-9]/g,'');
      assert.ok(!old.has(normalized)&&!found.has(normalized),lesson.id);found.add(normalized);
      assert.equal(lesson.steps.length,4);assert.ok(lesson.steps.every(s=>s.english&&s.korean));
      const d=movieDetails[lesson.id];assert.ok(d);assert.equal(d.reply,lesson.steps[3].english);assert.equal(d.replyKo,lesson.steps[3].korean);assert.equal(d.partners.length,2);assert.ok(Object.values(d).every(Boolean));assert.notEqual(d.example,lesson.steps[2].english);
    }
  }
  assert.equal(found.size,40);
});
