import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parsePracticeChecks,practiceKey,summarizePractice} from '../lib/ladder-progress';
import {businessTransfer} from '../lib/transfer-practice';
import {ladderSections} from '../lib/ladder-data';

test('existing progress records tolerate invalid JSON, invalid indexes and duplicates',()=>{
  for(const raw of [null,'bad','{}','null','true'])assert.deepEqual(parsePracticeChecks(raw,3),[]);
  assert.deepEqual(parsePracticeChecks('[2,1,2,0,-1,3,1.5,"1",null]',3),[0,1,2]);
});
test('home counts public unique expressions only, not legacy routes, shared movies twice or unverified completion',()=>{
  const values=new Map([[practiceKey('practice'),'[0,1,2,3,4,5]'],[practiceKey('hands-tied'),'[0,0,1]'],[practiceKey('take-your-time'),'[0,1,2]']]);
  const summary=summarizePractice({getItem:key=>values.get(key)??null});
  assert.equal(summary.total,198);
  assert.equal(summary.totalSteps,984);
  assert.equal(summary.complete,1);
  assert.equal(summary.checked,8);
  assert.deepEqual(summary.partial.map(x=>[x.id,x.checked,x.href]),[['hands-tied',2,'/ladder/bad-day/hands-tied']]);
  assert.equal(summary.next?.id,'prepare');
});
test('all ten workplace lessons have unique new transfer exercises with target words',()=>{
  const lessons=ladderSections.find(s=>s.id==='business')!.lessons;
  assert.equal(Object.keys(businessTransfer).length,lessons.length);
  for(const {id,steps} of lessons){
    const task=businessTransfer[id];
    assert.ok(task.prompt&&task.hint&&task.answer.includes(id));
    assert.ok(steps.every(s=>s.english!==task.answer));
  }
});

test('new expansion lessons use the same review record and appear in the resume panel',()=>{
  const newLesson=ladderSections.flatMap(s=>s.lessons).find(l=>l.id==='access')!;
  assert.ok(newLesson);
  const values=new Map([[practiceKey(newLesson.id),'[0,1,2]']]);
  const summary=summarizePractice({getItem:key=>values.get(key)??null});
  assert.equal(summary.checked,3);
  assert.deepEqual(summary.partial.map(x=>[x.id,x.checked,x.href]),[['access',3,'/ladder/access']]);
});
