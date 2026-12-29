'use client';
import {useEffect,useRef,useState} from 'react';
import type {LadderLesson} from '@/lib/ladder-data';
import Link from 'next/link';
import { LadderArt } from '../../ladder-art';

export function LadderPractice({lesson,section,previous,next,basePath='/ladder/'}:{lesson:LadderLesson;section:string;previous?:string;next?:string;basePath?:string}){
  const [repeat,setRepeat]=useState(3);
  const [speed,setSpeed]=useState(1);
  const [status,setStatus]=useState('');
  const [playing,setPlaying]=useState('');
  const [hidden,setHidden]=useState(false);
  const [revealed,setRevealed]=useState<number[]>([]);
  const [checked,setChecked]=useState<number[]>([]);
  const audio=useRef<HTMLAudioElement|null>(null);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const token=useRef(0);
  const storageKey='english-ladder-practice-v1:'+lesson.id;
  useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(saved))setChecked(saved.filter((n:unknown)=>Number.isInteger(n)&&Number(n)>=0&&Number(n)<lesson.steps.length));}catch{}return ()=>{token.current++;if(timer.current)clearTimeout(timer.current);audio.current?.pause()}},[storageKey,lesson.steps.length]);
  function stop(){token.current++;if(timer.current)clearTimeout(timer.current);audio.current?.pause();setPlaying('');setStatus('')}
  function play(clips:string[]){
    stop();const current=token.current;let index=0,pass=0;
    const speaker=audio.current??new Audio();audio.current=speaker;
    const advance=()=>{
      if(current!==token.current)return;
      if(index>=clips.length){setPlaying('');setStatus('듣기 완료! 소리 내어 따라 말한 뒤 복습 체크를 해 보세요.');return;}
      const clip=clips[index];setPlaying(clip);setStatus(`${clip==='word'?'표제어':clip+'단계'} · 반복 ${pass+1}/${repeat}`);
      speaker.src=`/audio/ladder/v1/${lesson.id}/${clip}.mp3`;speaker.playbackRate=speed;
      speaker.onended=()=>{if(current!==token.current)return;pass++;if(pass>=repeat){pass=0;index++}timer.current=setTimeout(advance,1800)};
      const fail=()=>{if(current===token.current){stop();setStatus('음성을 재생하지 못했어요. 다시 눌러 주세요.')}};
      speaker.onerror=fail;speaker.play().catch(fail);
    };advance();
  }
  function toggleCheck(i:number){setChecked(old=>{const updated=old.includes(i)?old.filter(j=>j!==i):[...old,i];try{localStorage.setItem(storageKey,JSON.stringify(updated))}catch{}return updated})}
  return <main className="ladder-practice ladder-story">
    <Link className="ladder-back" href="/">← English Ladder 전체</Link>
    <header className="ladder-hero ladder-story-hero"><div className="ladder-story-title"><span>{section}</span><h1 lang="en">{lesson.word}</h1><p>{lesson.meaning}</p><button type="button" className="ladder-button" onClick={()=>play(['word'])} aria-pressed={playing==='word'}>▶ 표제어 듣기</button><p className="ladder-tip">{lesson.tip}</p>{lesson.steps.length===3?<p className="ladder-tip">학습을 위해 자체 제작한 예문과 음성입니다.</p>:null}</div><LadderArt word={lesson.word} cinema={lesson.steps.length===3}/></header>
    <div className="ladder-controls" aria-label="반복 학습 설정">
      <label>반복 <select aria-label="반복" value={repeat} onChange={e=>{stop();setRepeat(Number(e.target.value))}}><option value={1}>1회</option><option value={3}>3회</option><option value={5}>5회</option></select></label>
      <label>속도 <select aria-label="속도" value={speed} onChange={e=>{stop();setSpeed(Number(e.target.value))}}><option value={.8}>0.8배</option><option value={1}>1배</option><option value={1.2}>1.2배</option></select></label>
      <button className="ladder-button primary" onClick={()=>play(lesson.steps.map((_,i)=>String(i+1)))}>▶ 전체 반복 듣기</button>
      <button className="ladder-button" onClick={stop}>■ 정지</button>
      <p role="status" aria-live="polite">{status||'듣고, 1.8초 쉬는 동안 따라 말해 보세요.'}</p>
    </div>
    <section className="ladder-recall">
      <div><h2>문장 사다리</h2><p>짧은 문장에서 시작해 한 계단씩 올라가세요. 듣고 따라 읽은 뒤 한국어만 보고 다시 말해 보세요.</p></div>
      <button className="ladder-button" onClick={()=>{setHidden(!hidden);setRevealed([])}} aria-pressed={hidden}>{hidden?'영어 다시 보기':'영어 가리고 복습'}</button>
      <div className="ladder-progress" role="status">내 복습 체크 {checked.length}/{lesson.steps.length}</div>
    </section>
    <ol className="ladder-steps">{lesson.steps.map((item,i)=><li key={i} className={playing===String(i+1)?'is-playing':''}>
      <div className="ladder-step-index">{String(i+1).padStart(2,'0')}</div>
      <div className="ladder-step-text">
        <small className="ladder-stage-name">{(lesson.steps.length===3?['핵심 표현','상황 확장','대화 이어가기']:['기본 문장','빈도 표현','시간·상황','이유 설명','의지 표현','목표 설명'])[i]}</small>
        <div className="ladder-step-en" lang="en">{!hidden||revealed.includes(i)?item.english:<button className="ladder-reveal" onClick={()=>setRevealed(old=>[...old,i])}>영어 정답 보기</button>}</div>
        <p>{item.korean}</p>
        <div className="ladder-step-actions"><button className="ladder-button" onClick={()=>play([String(i+1)])} aria-label={`${i+1}단계 듣기`} aria-pressed={playing===String(i+1)}>▶ 듣기</button>
        <label><input type="checkbox" checked={checked.includes(i)} onChange={()=>toggleCheck(i)}/> 소리 내어 복습했어요</label></div>
      </div>
    </li>)}</ol>
    <p className="ladder-tip">복습 체크는 이 기기에만 저장됩니다.</p>
    <nav className="ladder-navigation">{previous?<Link href={basePath+previous}>← 이전 레슨</Link>:<Link href="/">← 전체 학습</Link>}{next?<Link href={basePath+next}>다음 레슨 →</Link>:<Link href="/">전체 주제 →</Link>}</nav>
  </main>;
}
