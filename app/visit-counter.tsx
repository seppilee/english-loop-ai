'use client';
import {useEffect,useState} from 'react';
import {Users} from 'lucide-react';
type Counts={available:true;today:number;total:number;since:string|null;day:string};
// One home-page visit request per browser page mount, including Strict Mode.
let pending:Promise<Counts|null>|null=null;
function loadCounts(){
  if(!pending)pending=fetch('/api/public-visits',{method:'POST',credentials:'same-origin',cache:'no-store'}).then(async r=>{
    if(!r.ok)return null;const d=await r.json();return d.available&&Number.isSafeInteger(d.today)&&Number.isSafeInteger(d.total)?d as Counts:null;
  }).catch(()=>null);
  return pending;
}
export function VisitCounter(){
  const [counts,setCounts]=useState<Counts|null>(null);
  useEffect(()=>{let active=true;void loadCounts().then(v=>{if(active)setCounts(v)});return()=>{active=false}},[]);
  if(!counts)return null;
  return <div className="ladder-visit-counter" aria-label="홈 방문 횟수 집계">
    <span className="ladder-visit-icon"><Users size={18} aria-hidden="true"/></span>
    <span>오늘 방문 <b>{counts.today.toLocaleString('ko-KR')}</b></span>
    <span>누적 방문 <b>{counts.total.toLocaleString('ko-KR')}</b></span>
    <small>{counts.since?counts.since+'부터 집계 · ':''}브라우저당 하루 1회 기준(추정)</small>
  </div>;
}
