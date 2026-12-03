'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {BookOpen,ChevronRight,CheckCircle2,Headphones,PenLine,Wallet,GraduationCap,ArrowLeft,CalendarDays,Send,Sparkles,ShieldCheck,RotateCcw,ClipboardCheck,Coins,Menu,Users,Check,LockKeyhole} from 'lucide-react';
import {lessonFor,lessons,todayKst,normalizeSentence,type Example} from '@/lib/lesson';
import dynamic from 'next/dynamic';
import type {CourseHistory,CourseId,CourseRecord,RecallEvent} from '@/lib/course-learning';
import {recordRecallEvent} from '@/lib/course-recall';
import {WordCard} from './word-card';

const SentenceCourse=dynamic(()=>import('./sentence-course').then(module=>module.SentenceCourse),{loading:()=> <p role="status">영작 과정을 불러오는 중이에요.</p>});

type Missions={reading:boolean;memory:boolean;tomorrow:boolean;tomorrowText:string;writing:string;correction?:Correction};
type Correction={corrected:string;natural:string;korean:string;explanation:string};
type RecordMap=Record<string,Missions>;
type Store={people:string[]; records:Record<string,RecordMap>; payouts:Record<string,number>; packProgress:Record<string,string[]>; guestPackProgress:string[]; courseHistory:Record<string,Partial<Record<CourseId|'business-intermediate',CourseHistory>>>};
const initialStore:Store={people:[],records:{},payouts:{},packProgress:{},guestPackProgress:[],courseHistory:{}};
const DEFAULT_RECORD:Missions={reading:false,memory:false,tomorrow:false,tomorrowText:'',writing:''};
function kstHuman(date:string){return new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'long',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'))}
function money(v:number){return v.toLocaleString('ko-KR')+'원'}
function safeRead():Store{try{const data=JSON.parse(localStorage.getItem('english-loop-ai-demo-v1')||'null');if(data&&Array.isArray(data.people)&&data.records)return {...initialStore,...data,packProgress:data.packProgress??{},courseHistory:data.courseHistory??{}};return initialStore}catch{return initialStore}}
const TODAY=()=>todayKst();
export default function Home(){
 const [store,setStore]=useState<Store>(initialStore);
 const [ready,setReady]=useState(false);
 const [person,setPerson]=useState('');
 const [nameInput,setNameInput]=useState('');
 const [section,setSection]=useState<'learn'|'memorize'|'packs'|'wallet'|'parent'>('learn');
 const [selectedPack,setSelectedPack]=useState<CourseId>('exam');
 const [date,setDate]=useState('2026-12-03');
 const [writing,setWriting]=useState('');
 const [feedback,setFeedback]=useState<Correction|null>(null);
 const [working,setWorking]=useState(false);
 const [error,setError]=useState('');
 const [audioError,setAudioError]=useState('');
 const activeAudio=useRef<HTMLAudioElement|null>(null);
 const [answers,setAnswers]=useState(['','','']);
 const [testOpen,setTestOpen]=useState(false);
 const [incorrectAnswers,setIncorrectAnswers]=useState<number[]>([]);
 const [revealed,setRevealed]=useState<Partial<Record<number,'hint'|'answer'>>>({});
 const [showToday,setShowToday]=useState(false);
 const lesson=useMemo(()=>lessonFor(date),[date]);
 const nextLesson=lessons[Math.min(lessons.length-1,lessons.findIndex(l=>l.word===lesson.word)+1)];
 useEffect(()=>{
  setDate(TODAY());
  setStore(safeRead());
  setReady(true);
  const pack=new URLSearchParams(window.location.search).get('pack');
  if(pack==='exam'||pack==='business'){
   setSelectedPack(pack);
   setSection('packs');
  }
 },[]);
 useEffect(()=>{if(ready)localStorage.setItem('english-loop-ai-demo-v1',JSON.stringify(store))},[store,ready]);
 const record=store.records[person]?.[date]??DEFAULT_RECORD;
 useEffect(()=>{setWriting(record.writing||'');setFeedback(record.correction||null);setAnswers(['','','']);setIncorrectAnswers([]);setRevealed({});setTestOpen(false);setError('')},[person,date]); // eslint-disable-line react-hooks/exhaustive-deps
 useEffect(()=>{
  setAudioError('');
  return ()=>{
   const audio=activeAudio.current;
   activeAudio.current=null;
   audio?.pause();
  };
 },[person,date,section]);

 function playPronunciation(clip:string){
  activeAudio.current?.pause();
  setAudioError('');
  const audio=new Audio(`/audio/en-us/v1/${lesson.word}/${clip}.mp3`);
  activeAudio.current=audio;
  const showAudioError=()=>{
   if(activeAudio.current===audio){
    setAudioError('발음 음원을 재생하지 못했어요. 연결을 확인하고 다시 눌러 주세요.');
   }
  };
  audio.addEventListener('error',showAudioError,{once:true});
  void audio.play().catch(showAudioError);
 }
 function changeMissions(patch:Partial<Missions>){setStore(prev=>({...prev,records:{...prev.records,[person]:{...(prev.records[person]||{}),[date]:{...DEFAULT_RECORD,...prev.records[person]?.[date],...patch}}}}))}
 function totalFor(p:string){
  const records=Object.values(store.records[p]||{});
  const total=records.reduce((sum,r)=>sum+(r.reading?500:0)+(r.memory?1500:0)+(r.tomorrow?500:0),0);
  return total-(store.payouts[p]||0);
 }
 const todayAmount=(record.reading?500:0)+(record.memory?1500:0)+(record.tomorrow?500:0);
 function join(){const n=nameInput.trim().slice(0,24);if(!n)return;setStore(s=>({...s,people:s.people.includes(n)?s.people:[...s.people,n]}));setPerson(n);setSection('learn')}
 async function correct(){if(!writing.trim()||working)return;setError('');setWorking(true);changeMissions({writing:writing.trim()});try{const response=await fetch('/api/correct',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({word:lesson.word,sentence:writing.trim()})});const data=await response.json();if(!response.ok){setError(data.error||'교정이 실패했습니다.');return}setFeedback(data);changeMissions({writing:writing.trim(),correction:data})}catch{setError('네트워크 오류가 발생했습니다.')}finally{setWorking(false)}}
 function editMemoryAnswer(index:number,value:string){
  setAnswers(previous=>previous.map((answer,i)=>i===index?value:answer));
  setIncorrectAnswers(previous=>previous.filter(i=>i!==index));
 }

 function toggleMemoryReveal(index:number,kind:'hint'|'answer'){
  setRevealed(previous=>({...previous,[index]:previous[index]===kind?undefined:kind}));
 }

 function checkMemory(){
  const incorrect=lesson.examples.flatMap((example,i)=>normalizeSentence(answers[i]??'')===normalizeSentence(example.english)?[]:[i]);
  setIncorrectAnswers(incorrect);
  setRevealed({});
  if(incorrect.length===0){
   changeMissions({memory:true});
   setTestOpen(false);
  }
 }
 function openPack(pack:CourseId){
  setSelectedPack(pack);
  setSection('packs');
 }

 const courseOwner=person?`profile:${person}`:'guest';
 const courseHistoryKey=selectedPack==='business'?'business-intermediate':'exam';
 const history=store.courseHistory[courseOwner]?.[courseHistoryKey]??{};

 function saveCourseLesson(day:number,result:CourseRecord){
  setStore(previous=>{
   const ownerHistory=previous.courseHistory[courseOwner]??{};
   const course=ownerHistory[courseHistoryKey]??{};
   if(course[day])return previous;
   return {...previous,courseHistory:{...previous.courseHistory,[courseOwner]:{...ownerHistory,[courseHistoryKey]:{...course,[day]:result}}}};
  });
 }

 function saveCourseRecall(day:number,event:RecallEvent){
  setStore(previous=>{
   const ownerHistory=previous.courseHistory[courseOwner];
   const course=ownerHistory?.[courseHistoryKey];
   const lesson=course?.[day];
   if(!course||!lesson||lesson.date>=date)return previous;
   const recall=recordRecallEvent(lesson.recall,event,date);
   if(recall===lesson.recall)return previous;
   return {...previous,courseHistory:{...previous.courseHistory,[courseOwner]:{...ownerHistory,[courseHistoryKey]:{...course,[day]:{...lesson,recall}}}}};
  });
 }
 function copyReport(){const txt=`📚 English Loop AI | ${date}\n👧 ${person}\n오늘 단어: ${lesson.word} (${lesson.meaning})\n\n${lesson.examples.map((e,i)=>`${i+1}. ${e.english}\n${e.korean}`).join('\n\n')}\n\n🔊 큰 소리로 읽기: ${record.reading?'완료':'미완료'}\n🧠 3문장 암기: ${record.memory?'완료':'미완료'}\n✍️ 내일 단어 영작: ${record.tomorrow?'완료':'미완료'}\n💰 오늘 적립금: ${money(todayAmount)}\n🏦 누적 적립금: ${money(totalFor(person))}`;navigator.clipboard.writeText(txt).then(()=>setError('카카오톡에 붙여넣을 학습 결과를 복사했어요.')).catch(()=>setError('복사 권한을 확인해 주세요.'))}
 const nav=[{key:'learn',icon:BookOpen,label:'오늘 학습'},{key:'memorize',icon:ClipboardCheck,label:'암기 확인'},{key:'packs',icon:BookOpen,label:'영작 과정'},{key:'wallet',icon:Wallet,label:'적립금'},{key:'parent',icon:Users,label:'전체 현황'}] as const;
 return <main className="shell">
   <aside className="sidebar"><div className="brand"><div className="brand-mark"><GraduationCap size={25}/></div><div><b>english loop<span>.</span></b><small>AI LEARNING STUDIO</small></div></div>
     <div className="sidebar-section">MY LEARNING</div>
     <nav>{nav.map(item=><button key={item.key} className={'nav-link '+(section===item.key?'active':'')} onClick={()=>setSection(item.key)}><item.icon size={19}/><span>{item.label}</span>{section===item.key?<ChevronRight size={17}/>:null}</button>)}</nav>
     <div className="sidebar-bottom"><div className="tiny-orb">✦</div><p>매일 한 단어,<br/><strong>영어 실력은 차곡차곡.</strong></p><span>One word. Three sentences.</span></div>
   </aside>
   <div className="workspace">
    <header className="topbar"><div className="mobile-brand"><GraduationCap size={21}/><b>english loop<span>.</span></b></div><div className="top-left"><span className="status-dot"/> 300일의 작은 성장</div><div className="top-actions"><div className="date-display"><CalendarDays size={15}/> {kstHuman(date)}</div>{person?<button className="user-chip" onClick={()=>setPerson('')}><span className="avatar">{person.slice(0,1)}</span>{person}<ChevronRight size={14}/></button>:null}</div></header>
    <div className="content">
      {section!=='packs'&&(!person||section==='learn')?<section className="pack-entry" aria-labelledby="pack-entry-title">
       <div className="pack-entry-heading">
        <h2 id="pack-entry-title">300회 영어 영작 과정</h2>
        <span>무료 데모</span>
       </div>
       <div className="pack-entry-grid">
        <button type="button" className="pack-entry-card" onClick={()=>openPack('exam')}>
         <BookOpen size={20} aria-hidden="true"/>
         <span><strong>수능 영어 1,000문장 도전</strong><small>수능 대비 단어 순서대로 매일 영작</small></span>
         <ChevronRight size={18} aria-hidden="true"/>
        </button>
        <button type="button" className="pack-entry-card" onClick={()=>openPack('business')}>
         <BookOpen size={20} aria-hidden="true"/>
         <span><strong>중급 비즈니스 1,000문장 도전</strong><small>회의·협상·프로젝트 어휘로 매일 영작</small></span>
         <ChevronRight size={18} aria-hidden="true"/>
        </button>
       </div>
       {!person?<p>단어 하나로 영작하면 AI가 교정 문장과 예문 두 개를 만들어 줘요.</p>:null}
      </section>:null}
      {section==='packs'?<>
       <button type="button" className="secondary pack-entry-back" onClick={()=>setSection('learn')}><ArrowLeft size={16} aria-hidden="true"/> 과정 선택</button>
       <SentenceCourse key={`${courseOwner}-${selectedPack}`} course={selectedPack} date={date} history={history} onSave={saveCourseLesson} onRecall={saveCourseRecall}/>
      </>:!person?<><div className="intro"><span className="eyebrow">WELCOME TO YOUR ENGLISH JOURNEY</span><h1>매일 한 단어,<br/><em>조금씩 더 자신 있게.</em></h1><p>직접 영작하고, AI에게 교정받고, 세 문장을 내 것으로 만들어 보세요.</p></div><div className="login-card"><div className="round-icon"><Users size={24}/></div><h2>오늘은 누가 공부하나요?</h2><p>체험용 별명을 입력해 주세요. 실제 학생 정보는 입력하지 마세요.</p><div className="inline-form"><input aria-label="체험용 별명" placeholder="체험용 별명을 입력하세요" value={nameInput} onChange={e=>setNameInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&join()} maxLength={24}/><button className="primary" onClick={join}>학습 시작 <ChevronRight size={18}/></button></div>{store.people.length>0?<div className="known-people"><span>이전에 학습한 학생</span>{store.people.map(p=><button key={p} onClick={()=>{setPerson(p);setSection('learn')}}><span className="avatar">{p.slice(0,1)}</span> {p}<ChevronRight size={14}/></button>)}</div>:null}<p className="privacy-hint"><LockKeyhole size={14}/> 체험판 학습 내역은 이 브라우저에만 저장됩니다.</p></div></>:
      <><div className="intro compact"><span className="eyebrow">YOUR DAILY LEARNING ROUTINE</span><div className="heading-row"><div><h1>{person}, 오늘도 <em>한 걸음!</em> <span className="flower">✳</span></h1><p>작은 연습이 모여 큰 실력이 돼요. 오늘의 문장을 완성해 볼까요?</p></div><div className="intro-badge"><span>이번 학습</span><strong>{lesson.rank.toString().padStart(2,'0')} <small>/ 300</small></strong></div></div></div>
      {section==='learn'?<><div className="section-heading"><span className="step-pill">STEP 01</span><h2>오늘의 단어</h2><span className="subtle">하루 한 단어</span></div>{audioError?<p role="alert" className="message error">{audioError}</p>:null}<WordCard word={lesson.word} meaning={lesson.meaning} tag={`수능 필수 어휘 · ${lesson.rank}위`} pronunciation={lesson.pronunciation} related={lesson.derivations} onPlay={()=>playPronunciation('word')}/>
        <div className="section-heading space-top"><span className="step-pill">STEP 02</span><h2>나만의 영어 문장 만들기</h2></div><div className="panel"><div className="panel-top"><div><strong>오늘의 단어를 활용해 영작해 보세요.</strong><p>틀려도 괜찮아요! 직접 생각하고 써보는 게 가장 중요해요.</p></div><PenLine size={23} className="muted-icon"/></div><textarea className="writing-input" placeholder={`예) I perceive...\n\n${lesson.word}를 활용해 자유롭게 문장을 완성해 보세요.`} value={writing} onChange={e=>setWriting(e.target.value)} maxLength={650}/><div className="action-row"><span>{writing.length} / 650자</span><button className="primary" disabled={writing.trim().length<5||working} onClick={correct}><Sparkles size={17}/>{working?'교정 중...':'AI 영작 교정받기'}<ChevronRight size={16}/></button></div>{error?<div role="alert" className="message error">{error}</div>:null}{feedback?<div className="feedback"><div className="feedback-title"><CheckCircle2 size={18}/> AI 교정 피드백</div><div className="feedback-grid"><div><span>문법 교정</span><p>{feedback.corrected}</p></div><div><span>더 자연스럽게</span><p>{feedback.natural}</p></div><div><span>우리말 해석</span><p>{feedback.korean}</p></div><div><span>이렇게 배워요</span><p>{feedback.explanation}</p></div></div></div>:null}</div>
        <div className="section-heading space-top"><span className="step-pill">STEP 03</span><h2>오늘의 핵심 3문장</h2><span className="subtle">듣고, 읽고, 기억하기</span></div><div className="examples">{lesson.examples.map((ex,i)=><div className="example" key={ex.english}><span className="example-no">{String(i+1).padStart(2,'0')}</span><div><strong>{ex.english}</strong><p>{ex.korean}</p></div><button aria-label={`${i+1}번 문장 듣기`} className="listen" onClick={()=>playPronunciation(String(i+1))}><Headphones size={19}/></button></div>)}</div><div className="bottom-actions"><button className="secondary" onClick={copyReport}><Send size={17}/> 카카오톡 공유용 복사</button><button className="primary" onClick={()=>setSection('memorize')}>암기 테스트 하러 가기 <ChevronRight size={17}/></button></div></>:
      section==='memorize'?<><div className="section-heading"><span className="step-pill">STEP 04</span><h2>3문장 암기 도전</h2></div><div className="panel challenge"><div className="round-icon"><ClipboardCheck size={27}/></div><h2>이제 내 문장으로 만들어 볼까요?</h2><p>한국어 뜻을 보고 영어 문장 3개를 정확히 입력하면 암기 미션이 완료됩니다.</p><div className="progress-line"><span>암기 미션</span><strong>{record.memory?'완료!':'도전 중'}</strong></div><div className="progress-track"><div style={{width:record.memory?'100%':'0%'}}/></div>{!testOpen&&!record.memory?<button className="primary wide" onClick={()=>{setTestOpen(true);setError('')}}>암기 테스트 시작 <ChevronRight size={17}/></button>:null}{record.memory?<div className="success"><CheckCircle2 size={19}/> 오늘 3문장 암기 완료! +1,500원 적립</div>:null}</div>
       {testOpen&&!record.memory?<div className="panel test-panel">
        {lesson.examples.map((ex,i)=>{
         const incorrect=incorrectAnswers.includes(i);
         const hintOpen=revealed[i]==='hint';
         const answerOpen=revealed[i]==='answer';
         const hintId=`memory-hint-${i}`;
         const answerId=`memory-answer-${i}`;
         const feedbackId=`memory-feedback-${i}`;

         return <div className="test-item" key={i}>
          <span className="test-number">문제 {i+1}</span>
          <p>{ex.korean}</p>
          <textarea
           aria-label={`암기 문장 ${i+1}`}
           aria-invalid={incorrect||undefined}
           aria-describedby={incorrect?feedbackId:undefined}
           placeholder="영어 문장을 입력하세요"
           value={answers[i]??''}
           onChange={event=>editMemoryAnswer(i,event.target.value)}
          />
          {incorrect?<p id={feedbackId} className="memory-feedback">정답과 다른 문장이에요. 다시 확인해 보세요.</p>:null}
          <div className="memory-actions">
           <button type="button" className="secondary" aria-expanded={hintOpen} aria-controls={hintId} onClick={()=>toggleMemoryReveal(i,'hint')}>힌트</button>
           <button type="button" className="secondary" aria-expanded={answerOpen} aria-controls={answerId} onClick={()=>toggleMemoryReveal(i,'answer')}>정답 보기</button>
          </div>
          <div className="memory-reveal" id={hintId} hidden={!hintOpen}>
           <span>순서를 섞은 단어·구문</span>
           <ul lang="en">{ex.memoryHints.map(phrase=><li key={phrase}>{phrase}</li>)}</ul>
          </div>
          <div className="memory-reveal" id={answerId} hidden={!answerOpen}>
           <span>정답 문장</span>
           <p lang="en">{ex.english}</p>
          </div>
         </div>;
        })}
        <div aria-live="polite">
         {incorrectAnswers.length>0?<div className="message error">
          {incorrectAnswers.map(i=>`${i+1}번`).join(', ')} 문장을 다시 확인해 보세요.
         </div>:null}
        </div>
        <div className="action-row"><span>대소문자와 문장부호는 채점에서 제외</span><button className="primary" onClick={checkMemory}>제출하고 채점하기 <Check size={18}/></button></div>
       </div>:null}
       <div className="panel tasks"><div className="task-head"><h2>오늘의 나머지 미션</h2><span>아빠 확인 후 완료 처리</span></div><button className={'task '+(record.reading?'task-done':'')} onClick={()=>changeMissions({reading:!record.reading})}><span className="check-box">{record.reading?<Check size={17}/>:null}</span><div><strong>큰 소리로 3번씩 읽어주기</strong><p>아빠 앞에서 세 문장 읽기 · 보호자가 확인한 뒤 체크</p></div><b>+500원</b></button><div className="tomorrow"><div className="tomorrow-head"><PenLine size={19}/><div><strong>내일 단어 미리 영작</strong><small>{nextLesson.word} — {nextLesson.meaning}</small></div><b>+500원</b></div><textarea placeholder={`${nextLesson.word}를 활용해 영어 문장을 직접 써보세요.`} value={record.tomorrowText} onChange={e=>changeMissions({tomorrowText:e.target.value,tomorrow:false})}/><button className="secondary" disabled={record.tomorrowText.trim().length<5||!record.tomorrowText.toLowerCase().includes(nextLesson.word)} onClick={()=>changeMissions({tomorrow:true})}>{record.tomorrow?<><Check size={16}/> 영작 미션 완료</>:'내일 영작 제출하기'}</button></div></div></>:
      section==='wallet'?<><div className="section-heading"><span className="step-pill">MY REWARDS</span><h2>나의 영어 적립금 통장</h2></div><div className="wallet-hero"><div><span>나의 누적 적립금</span><strong>{money(totalFor(person))}</strong><p>매일 조금씩 쌓이는 나의 노력 ✨</p></div><div className="wallet-icon"><Wallet size={42}/></div></div><div className="panel"><div className="task-head"><h2>오늘 미션 내역</h2><span>{date}</span></div>{[['큰 소리로 읽기',record.reading,500],['세 문장 암기 테스트',record.memory,1500],['내일 단어 미리 영작',record.tomorrow,500]].map(([label,done,amount])=><div className="reward-line" key={String(label)}><span>{done?<CheckCircle2 size={19} className="green"/>:<div className="empty-dot"/>}{label}</span><b>{done?'+'+money(Number(amount)):'미완료'}</b></div>)}<div className="reward-total"><span>오늘 적립</span><b>{money(todayAmount)}</b></div><div className="note"><ShieldCheck size={17}/> 중복 적립 없이 날짜별로 합산됩니다. 지급액 관리와 기기 간 동기화는 정식 버전에서 제공할 예정입니다.</div></div><div className="bottom-actions"><button className="primary" onClick={copyReport}><Send size={17}/> 적립금 내역 복사</button></div></>:
      <><div className="section-heading"><span className="step-pill">PARENT VIEW</span><h2>학생별 학습 현황</h2></div><div className="warning-note"><LockKeyhole size={18}/><div><b>체험판 관리자 화면</b><p>로그인 기능을 연결하기 전에는 같은 브라우저를 사용하는 누구나 볼 수 있습니다. 실제 학생 정보는 입력하지 마세요.</p></div></div><div className="people-grid">{store.people.map(p=><div className="person-card" key={p}><div className="person-card-head"><span className="avatar">{p.slice(0,1)}</span><strong>{p}</strong></div><span>누적 적립금</span><b>{money(totalFor(p))}</b><small>오늘 미션 {([store.records[p]?.[date]?.reading,store.records[p]?.[date]?.memory,store.records[p]?.[date]?.tomorrow].filter(Boolean).length)}/3</small></div>)}</div><div className="note">현재는 사용자 기기에만 기록됩니다. 공식적인 학습 기록 및 보상 정산에는 보호자 계정과 서버 데이터베이스가 필요합니다.</div></>}
      </>}
      <footer className="footer">© 2026 English Loop AI v2 <span>작은 습관이 큰 성장을 만들어요.</span></footer>
    </div>
    {person?<div className="mobile-nav">{nav.map(item=><button key={item.key} className={section===item.key?'selected':''} onClick={()=>setSection(item.key)}><item.icon size={20}/><small>{item.label}</small></button>)}</div>:null}
   </div>
 </main>
}
