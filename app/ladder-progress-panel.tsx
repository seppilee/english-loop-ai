'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {practiceKeyPrefix,summarizePractice} from '@/lib/ladder-progress';

export function LadderProgressPanel(){
  const [summary,setSummary]=useState<ReturnType<typeof summarizePractice>|null>(null);
  const [unavailable,setUnavailable]=useState(false);
  useEffect(()=>{
    function refresh(){try{setSummary(summarizePractice(localStorage));setUnavailable(false)}catch{setSummary(null);setUnavailable(true)}}
    function onStorage(event:StorageEvent){if(event.key===null||event.key.startsWith(practiceKeyPrefix))refresh()}
    refresh();
    window.addEventListener('storage',onStorage);
    window.addEventListener('pageshow',refresh);
    return()=>{window.removeEventListener('storage',onStorage);window.removeEventListener('pageshow',refresh)}
  },[]);
  if(unavailable)return <section className="ladder-progress-panel" aria-label="내 복습 현황"><h3>내 복습 현황</h3><p>이 기기의 저장소에 접근할 수 없어요. 복습은 계속할 수 있지만 진행 기록은 확인할 수 없습니다.</p></section>;
  if(!summary)return null;
  const next=summary.partial[0]??summary.next??summary.review;
  return <section className="ladder-progress-panel" aria-label="내 복습 현황">
    <div><span className="ladder-section-kicker">MY PRACTICE</span><h3>오늘도 한 계단씩</h3>
      <p><b>{summary.complete}/{summary.total}개 레슨 전체 체크</b> · 문장 {summary.checked}/{summary.totalSteps}단계 체크</p>
      <progress max={summary.totalSteps} value={summary.checked} aria-label="문장 사다리 및 영화 영어 복습 체크 진행률"/>
      <p className="ladder-progress-note">문장 사다리와 영화 영어의 직접 체크 기록입니다. 강세·영작은 별도이며, 이 기기에만 저장돼요. 같은 표현은 한 번만 집계합니다.</p>
    </div>
    {next&&<div><Link className="ladder-start" href={next.href}>{summary.partial.length?'미완료 레슨 이어하기':summary.next?'새 레슨 시작':'다시 복습하기'} →</Link><p lang="en">{next.word}</p>
    {summary.partial.length>0&&<div className="ladder-progress-partials"><small>미완료 {summary.partial.length}개</small>{summary.partial.slice(0,4).map(lesson=><Link key={lesson.id} href={lesson.href}>{lesson.word} ({lesson.checked}/{lesson.steps})</Link>)}</div>}</div>}
  </section>;
}
