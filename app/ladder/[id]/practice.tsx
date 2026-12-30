'use client';
import {useEffect,useRef,useState} from 'react';
import type {LadderLesson} from '@/lib/ladder-data';
import type {MovieDetail} from '@/lib/movie-learning';
import type {Detail} from '@/lib/ladder-detail';
import Link from 'next/link';
import { LadderArt } from '../../ladder-art';
import {parsePracticeChecks,practiceKey} from '@/lib/ladder-progress';
import {businessTransfer} from '@/lib/transfer-practice';

export function LadderPractice({lesson,detail,movie,section,previous,next,basePath='/ladder/',sequence}:{lesson:LadderLesson;detail?:Detail;movie?:MovieDetail;section:string;previous?:string;next?:string;basePath?:string;sequence?:{id:string;word:string}[]}){
  const [repeat,setRepeat]=useState(3);
  const [speed,setSpeed]=useState(1);
  const [status,setStatus]=useState('');
  const [playing,setPlaying]=useState('');
  const [hidden,setHidden]=useState(false);
  const [revealed,setRevealed]=useState<number[]>([]);
  const [checked,setChecked]=useState<number[]>([]);
  const [saveError,setSaveError]=useState(false);
  const [quiz,setQuiz]=useState<'mistake'|'correct'|''>('');
  const [partner,setPartner]=useState('');
  const [movieAnswer,setMovieAnswer]=useState('');
  const audio=useRef<HTMLAudioElement|null>(null);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const token=useRef(0);
  const storageKey=practiceKey(lesson.id);
  const transfer=businessTransfer[lesson.id];
  useEffect(()=>{
    function refresh(){try{setChecked(parsePracticeChecks(localStorage.getItem(storageKey),lesson.steps.length));setSaveError(false)}catch{setChecked([]);setSaveError(true)}}
    function onStorage(event:StorageEvent){if(event.key===storageKey||event.key===null)refresh()}
    refresh();window.addEventListener('storage',onStorage);
    return ()=>{window.removeEventListener('storage',onStorage);token.current++;if(timer.current)clearTimeout(timer.current);audio.current?.pause()}
  },[storageKey,lesson.steps.length]);
  function stop(){token.current++;if(timer.current)clearTimeout(timer.current);audio.current?.pause();setPlaying('');setStatus('')}
  function play(clips:string[]){
    stop();const current=token.current;let index=0,pass=0;
    const speaker=audio.current??new Audio();audio.current=speaker;
    const advance=()=>{
      if(current!==token.current)return;
      if(index>=clips.length){setPlaying('');setStatus('듣기 완료! 소리 내어 따라 말한 뒤 복습 체크를 해 보세요.');return;}
      const clip=clips[index];setPlaying(clip);setStatus(`${clip==='word'?'표제어':clip==='example'?'추가 예문':clip==='correct'?'실수 교정':clip+'단계'} · 반복 ${pass+1}/${repeat}`);
      speaker.src=`/audio/ladder/v1/${lesson.id}/${clip}.mp3`;speaker.playbackRate=speed;
      speaker.onended=()=>{if(current!==token.current)return;pass++;if(pass>=repeat){pass=0;index++}timer.current=setTimeout(advance,1800)};
      const fail=()=>{if(current===token.current){stop();setStatus('음성을 재생하지 못했어요. 다시 눌러 주세요.')}};
      speaker.onerror=fail;speaker.play().catch(fail);
    };advance();
  }
  function toggleCheck(i:number){
    const toggle=(old:number[])=>old.includes(i)?old.filter(j=>j!==i):[...old,i];
    try{const old=parsePracticeChecks(localStorage.getItem(storageKey),lesson.steps.length);const updated=toggle(old);localStorage.setItem(storageKey,JSON.stringify(updated));setChecked(updated);setSaveError(false)}
    catch{setChecked(toggle(checked));setSaveError(true)}
  }
  return <main className="ladder-practice ladder-story">
    <Link className="ladder-back" href="/">← English Ladder 전체</Link>
    <header className="ladder-hero ladder-story-hero"><div className="ladder-story-title"><span>{section}</span><h1 lang="en">{lesson.word}</h1><p>{lesson.meaning}</p><button type="button" className="ladder-button" onClick={()=>play(['word'])} aria-pressed={playing==='word'}>▶ 표제어 듣기</button><p className="ladder-tip">{lesson.tip}</p>{(movie||lesson.steps.length===3)?<p className="ladder-tip">학습을 위해 자체 제작한 예문과 음성입니다.</p>:null}</div><LadderArt word={lesson.word} cinema={!!movie||lesson.steps.length===3}/></header>
    {movie&&<div className="movie-learning">
      <section className="ladder-detail-card movie-context"><span className="ladder-detail-kicker">SCENE TO SENTENCE · 상황에서 문장으로</span><h2>이야기 속에서 배우는 영어</h2><p>{movie.theme}</p><p className="movie-situation"><b>{movie.situation}</b></p><p className="ladder-tip">영화의 상황을 소재로 자체 제작한 학습용 예문·대화·미국식 음성입니다. 실제 영화 대사·자막·음원은 사용하지 않았습니다.</p><a className="ladder-dictionary" target="_blank" rel="noreferrer" href={movie.source}>Netflix 작품 정보 ↗</a></section>
      <div className="movie-journey" aria-label="연결 학습 순서"><span>01 핵심 표현</span><span>02 짧은 문장</span><span>03 상황 확장</span><span>04 대화</span><span>05 응용·말하기</span></div>
      {sequence&&<nav className="movie-sequence" aria-label="영화 연결 표현"><strong>이야기 순서 · {sequence.findIndex(x=>x.id===lesson.id)+1}/{sequence.length}</strong><ol>{sequence.map((x,i)=><li key={x.id}><Link className={x.id===lesson.id?'current':''} aria-current={x.id===lesson.id?'step':undefined} href={basePath+x.id}><span>{String(i+1).padStart(2,'0')}</span>{x.word}</Link></li>)}</ol></nav>}
      <div className="ladder-detail-top">
        <section className="ladder-detail-card" id="meaning"><span className="ladder-detail-kicker">01 · KEY EXPRESSION</span><h2>핵심 표현과 쓰임</h2><strong className="ladder-detail-key" lang="en">{lesson.word}</strong><p>{lesson.meaning}</p><p>{movie.grammar}</p><button className="ladder-button" onClick={()=>play(['word'])}>▶ 핵심 표현 반복 듣기</button></section>
        <section className="ladder-detail-card" id="partners"><span className="ladder-detail-kicker">02 · LANGUAGE CHUNKS</span><h2>짝꿍 표현</h2><p>같은 문맥에서 함께 기억할 표현입니다.</p><div className="ladder-partners">{movie.partners.map(x=><span key={x} lang="en">{x}</span>)}</div><p>핵심 표현을 문장 사다리에서 확장한 뒤 실제 대화처럼 이어 말하세요.</p></section>
      </div>
      </div>}
    {detail&&<nav className="ladder-detail-nav" aria-label="레슨 차례"><a href="#meaning">뜻과 쓰임</a><a href="#sound">발음</a><a href="#partners">짝꿍 표현</a><a href="#sentence-ladder">문장 사다리</a><a href="#similar-family">비슷한 말·단어 가족</a><a href="#mistakes">실수 교정</a><a href="#quiz">연습문제</a></nav>}
    {detail&&<div className="ladder-detail-top">
      <section id="meaning" className="ladder-detail-card"><span className="ladder-detail-kicker">01 · MEANING</span><h2>뜻과 쓰임</h2><strong className="ladder-detail-key">{lesson.meaning}</strong><p><b>{detail.pos??"동사"}</b> · {detail.usage}</p></section>
      <section id="sound" className="ladder-detail-card"><span className="ladder-detail-kicker">02 · PRONUNCIATION</span><h2>발음의 리듬</h2><strong className="ladder-detail-key" lang="en">{detail.stress}</strong><p lang="en">{detail.ipa}</p><p>대문자로 표시한 음절에 강세를 두세요. 미국식 영어로 미리 제작한 음성을 반복해서 들어 보세요.</p><button type="button" className="ladder-button" onClick={()=>play(['word'])}>▶ 미국식 발음 듣기</button> <a className="ladder-dictionary" href={'https://www.oxfordlearnersdictionaries.com/us/definition/english/'+lesson.word} target="_blank" rel="noreferrer">Oxford 발음 확인 ↗</a></section>
      <section id="partners" className="ladder-detail-card wide"><span className="ladder-detail-kicker">03 · COLLOCATIONS</span><h2>짝꿍 표현</h2><p>단어와 자주 함께 쓰이는 표현의 학습 예시입니다. 실측 빈도 순위는 아닙니다.</p><div className="ladder-partners">{detail.partners.map(p=><span key={p} lang="en">{p}</span>)}</div><div className="ladder-detail-example"><b lang="en">{detail.example}</b><p>{detail.translation}</p><button className="ladder-button" onClick={()=>play(['example'])} aria-pressed={playing==='example'}>▶ 예문 반복 듣기</button></div></section>
    </div>}
    <div className="ladder-controls" aria-label="반복 학습 설정">
      <label>반복 <select aria-label="반복" value={repeat} onChange={e=>{stop();setRepeat(Number(e.target.value))}}><option value={1}>1회</option><option value={3}>3회</option><option value={5}>5회</option></select></label>
      <label>속도 <select aria-label="속도" value={speed} onChange={e=>{stop();setSpeed(Number(e.target.value))}}><option value={.8}>0.8배</option><option value={1}>1배</option><option value={1.2}>1.2배</option></select></label>
      <button className="ladder-button primary" onClick={()=>play(lesson.steps.map((_,i)=>String(i+1)))}>▶ 전체 반복 듣기</button>
      <button className="ladder-button" onClick={stop}>■ 정지</button>
      <p role="status" aria-live="polite">{status||'듣고, 1.8초 쉬는 동안 따라 말해 보세요.'}</p>
    </div>
    <section className="ladder-recall" id="sentence-ladder">
      <div><h2>문장 사다리</h2><p>짧은 문장에서 시작해 한 계단씩 올라가세요. 듣고 따라 읽은 뒤 한국어만 보고 다시 말해 보세요.</p></div>
      <button className="ladder-button" onClick={()=>{setHidden(!hidden);setRevealed([])}} aria-pressed={hidden}>{hidden?'영어 다시 보기':'영어 가리고 복습'}</button>
      <div className="ladder-progress" role="status">내 복습 체크 {checked.length}/{lesson.steps.length}</div>
    </section>
    <ol className="ladder-steps">{lesson.steps.map((item,i)=><li key={i} className={playing===String(i+1)?'is-playing':''}>
      <div className="ladder-step-index">{String(i+1).padStart(2,'0')}</div>
      <div className="ladder-step-text">
        <small className="ladder-stage-name">{(movie?['짧은 문장','정보 추가','상황 확장 · A','대화 응답 · B']:lesson.steps.length===3?['핵심 표현','상황 확장','대화 이어가기']:['기본 문장','빈도 표현','시간·상황','이유 설명','의지 표현','목표 설명'])[i]}</small>
        <div className="ladder-step-en" lang="en">{!hidden||revealed.includes(i)?item.english:<button className="ladder-reveal" onClick={()=>setRevealed(old=>[...old,i])}>영어 정답 보기</button>}</div>
        <p>{item.korean}</p>
        <div className="ladder-step-actions"><button className="ladder-button" onClick={()=>play([String(i+1)])} aria-label={`${i+1}단계 듣기`} aria-pressed={playing===String(i+1)}>▶ 듣기</button>
        <label><input type="checkbox" checked={checked.includes(i)} onChange={()=>toggleCheck(i)}/> 소리 내어 복습했어요</label></div>
      </div>
    </li>)}</ol>
    <p className="ladder-tip" role={saveError?'alert':undefined}>{saveError?'이 기기에 복습 체크를 저장하지 못했습니다. 새로고침하면 사라질 수 있어요.':'복습 체크는 이 기기에만 저장됩니다.'}</p>
    {movie&&<div className="ladder-detail-top">
      <section className="ladder-detail-card wide movie-dialogue" id="dialogue"><span className="ladder-detail-kicker">04 · CONNECTED DIALOGUE</span><h2>미니 대화 · A와 B</h2><p>같은 상황에서 상대의 말을 듣고 자연스럽게 반응하세요. A와 B를 번갈아 소리 내어 연습하세요.</p>{[2,3].map((i)=><div key={i} className={'movie-bubble '+(i===3?'reply':'')}><b>{i===2?'A':'B'}</b><div lang="en">{lesson.steps[i].english}</div><p>{lesson.steps[i].korean}</p><button className="ladder-button" onClick={()=>play([String(i+1)])}>▶ 듣기</button></div>)}<button className="ladder-button primary" onClick={()=>play(['3','4'])}>▶ A → B 대화 이어 듣기</button></section>
      <section className="ladder-detail-card wide" id="application"><span className="ladder-detail-kicker">05 · TRANSFER</span><h2>다른 상황에서 응용하기</h2><p>같은 표현을 일상이나 직장에서도 사용할 수 있어요.</p><div className="ladder-detail-example"><b lang="en">{movie.example}</b><p>{movie.translation}</p><button className="ladder-button" onClick={()=>play(['example'])}>▶ 응용 예문 반복 듣기</button></div></section>
      <section className="ladder-detail-card wide" id="movie-recall"><span className="ladder-detail-kicker">06 · ACTIVE RECALL</span><h2>한국어 → 영어 말하기·영작</h2><p>위 문장을 보지 않고 먼저 소리 내어 말한 뒤 직접 써 보세요. 뜻이 같으면 여러 표현이 가능해요.</p><div className="ladder-exercise"><h3>상황 응용 퀴즈</h3><p>{movie.translation}</p><textarea value={movieAnswer} onChange={e=>setMovieAnswer(e.target.value)} className="ladder-answer-input" rows={2} aria-label="영화 영작 연습" placeholder="영어 문장 쓰기" lang="en"/><details><summary>모범 표현 보기</summary><p lang="en">{movie.example}</p><button className="ladder-button" onClick={()=>play(['example'])}>▶ 모범 문장 듣기</button></details></div><div className="ladder-exercise"><h3>A의 말에 영어로 응답하기</h3><p lang="en">{lesson.steps[2].english}</p><p>이 뜻으로 답해 보세요: {lesson.steps[3].korean}</p><details><summary>응답 예시 보기</summary><p lang="en">{lesson.steps[3].english}</p><button className="ladder-button" onClick={()=>play(['4'])}>▶ 응답 듣기</button></details></div></section>
    </div>}
    {detail&&<div className="ladder-detail-top">
      <section className="ladder-detail-card wide" id="similar-family"><span className="ladder-detail-kicker">05 · COMPARE &amp; FAMILY</span><h2>비슷한 말, 다른 느낌</h2><p>{detail.contrast}</p><h3>단어 가족</h3><div className="ladder-partners">{detail.family.split(', ').map((p,i)=><span key={i}>{p}</span>)}</div></section>
      <section className="ladder-detail-card wide" id="mistakes"><span className="ladder-detail-kicker">06 · COMMON MISTAKES</span><h2>자주 하는 실수</h2><div className="ladder-correction"><p lang="en"><s>{detail.mistake}</s></p><p lang="en"><b>{detail.correction}</b></p><p>{detail.why}</p><button className="ladder-button" onClick={()=>play(['correct'])} aria-pressed={playing==='correct'}>▶ 바른 문장 듣기</button></div></section>
      <section className="ladder-detail-card wide" id="quiz"><span className="ladder-detail-kicker">07 · ACTIVE RECALL</span><h2>연습문제 · 직접 말하기</h2><p>위 문장 사다리의 여섯 문장도 영어를 가리고 복습하세요. 아래 세 가지 문제로 어휘와 쓰임을 확인합니다.</p>
        <div className="ladder-exercise"><h3>1. 자연스러운 문장을 고르세요.</h3><div className="ladder-quiz-options">{(['mistake','correct'] as const).map(v=><button type="button" key={v} className={quiz===v?(v==='correct'?'right':'wrong'):''} onClick={()=>setQuiz(v)} aria-pressed={quiz===v} lang="en">{v==='correct'?detail.correction:detail.mistake}</button>)}</div><p role="status">{quiz==='correct'?'정답이에요! '+detail.why:quiz==='mistake'?'다시 생각해 보세요. '+detail.why:''}</p></div>
        <div className="ladder-exercise"><h3>2. 짝꿍 표현을 하나 기억해서 써 보세요.</h3><input className="ladder-answer-input" value={partner} onChange={e=>setPartner(e.target.value)} aria-label="짝꿍 표현" placeholder="영어 표현 입력" lang="en"/><details><summary>예시 표현 보기</summary><p lang="en">{detail.partners.join(' · ')}</p></details></div>
        <div className="ladder-exercise"><h3>3. 한국어를 보고 영어로 말한 뒤 써 보세요.</h3><p>{detail.translation}</p><textarea className="ladder-answer-input" rows={2} aria-label="영작 연습" placeholder="영어 문장 입력" lang="en"/><details><summary>예시 문장 보기</summary><p lang="en">{detail.example}</p><button className="ladder-button" onClick={()=>play(['example'])}>▶ 모범 문장 듣기</button></details></div>
      </section>
    </div>}
    {transfer&&<section className="ladder-detail-card" aria-label="실무 응용 영작"><span className="ladder-detail-kicker">EXTRA · WORKPLACE TRANSFER</span><h2>실무 응용 영작</h2><p>오늘 배운 표현을 실제 업무처럼 활용해 보세요. 추가 문제는 텍스트 연습이며 자동 채점하지 않습니다.</p><p><b>{transfer.prompt}</b></p><details><summary>힌트 보기</summary><p lang="en">{transfer.hint}</p></details><textarea className="ladder-answer-input" rows={2} aria-label="실무 응용 영작 입력" placeholder="영어로 먼저 써 보세요" lang="en"/><details><summary>예시 답안 보기</summary><p lang="en">{transfer.answer}</p><p>같은 뜻을 전달하는 다른 표현도 가능해요.</p></details></section>}
    <nav className="ladder-navigation">{previous?<Link href={basePath+previous}>← 이전 레슨</Link>:<Link href="/">← 전체 학습</Link>}{next?<Link href={basePath+next}>다음 레슨 →</Link>:<Link href="/">전체 주제 →</Link>}</nav>
  </main>;
}
