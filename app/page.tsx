'use client';
import { PastPractice } from './past-practice';
import { LadderHome } from './ladder-home';
import { ladderSections,publicMovieSections } from '@/lib/ladder-data';
import { vocabularyLessons } from '@/lib/vocabulary-lessons';
import { practiceMode } from '@/lib/practice-window';
import { SiteFooter } from './site-footer';
import { VisitCounter } from './visit-counter';
import {useEffect,useMemo,useRef,useState} from 'react';
import {clipUrl,preloadClip} from '@/lib/audio-clips';
import {BookOpen,ChevronRight,CheckCircle2,Headphones,PenLine,Wallet,GraduationCap,ArrowLeft,CalendarDays,Send,Sparkles,ShieldCheck,RotateCcw,ClipboardCheck,Coins,Menu,Users,Check,LockKeyhole,TrendingUp,Home as HomeIcon,Clapperboard,AudioLines,ChevronDown} from 'lucide-react';
import {lessonFor,todayKst,normalizeSentence} from '@/lib/lesson';
import dynamic from 'next/dynamic';
import type {CourseHistory,CourseId,CourseRecord,RecallEvent} from '@/lib/course-learning';
import {recordRecallEvent} from '@/lib/course-recall';

import {WordCard} from './word-card';
import type {ParentPin,PayoutReceipt} from './parent-dashboard';
import {courseCatalog,courseHistoryKey as historyKey,courseIds,isBusinessCourse,isCourseId} from '@/lib/course-catalog';
import {addHint,canRequestCorrection,earnedForDay,englishWords,hintCost,qualifiesForWriting,type MissionAward,type RewardDay} from '@/lib/study-rewards';
import {isStudentTheme,studentThemes,type StudentTheme} from '@/lib/student-themes';

const SentenceCourse=dynamic(()=>import('./sentence-course').then(module=>module.SentenceCourse),{loading:()=> <p role="status">영작 과정을 불러오는 중이에요.</p>});

type Missions=RewardDay&{writing:string;tomorrowText?:string;correction?:Correction};
type Correction={corrected:string;natural:string;korean:string;explanation:string};
type RecordMap=Record<string,Missions>;
type Store={people:string[]; records:Record<string,RecordMap>; payouts:Record<string,number>; packProgress:Record<string,string[]>; guestPackProgress:string[]; courseHistory:Record<string,Partial<Record<CourseId|'business-intermediate',CourseHistory>>>; parentPin?:ParentPin; themes:Record<string,StudentTheme>; activeCourse:Record<string,CourseId>; payoutReceipts:Record<string,PayoutReceipt[]>};
const initialStore:Store={people:[],records:{},payouts:{},packProgress:{},guestPackProgress:[],courseHistory:{},themes:{},activeCourse:{},payoutReceipts:{}};
const DEFAULT_RECORD:Missions={writing:''};
function kstHuman(date:string){return new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'long',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'))}
function money(v:number){return v.toLocaleString('ko-KR')+'원'}
const STORE_KEY='english-loop-ai-demo-v1';
const PERSON_KEY='english-loop-device-person';
function safeRead():Store{
 const data=JSON.parse(localStorage.getItem(STORE_KEY)||'null');
 if(data&&Array.isArray(data.people)&&data.records)return {...initialStore,...data};
 return initialStore;
}
function withMission(store:Store,person:string,date:string,change:(day:Missions)=>Missions){
 const days=Object.hasOwn(store.records,person)?store.records[person]:{};
 const current=days[date]??DEFAULT_RECORD;
 const next=change(current);
 if(next===current)return store;
 return {...store,records:{...store.records,[person]:{...days,[date]:next}}};
}

function savedPerson(){
 try{return localStorage.getItem(PERSON_KEY)??''}catch{return ''}
}
function keepPerson(name:string){
 try{if(name)localStorage.setItem(PERSON_KEY,name);else localStorage.removeItem(PERSON_KEY)}catch{}
}
const TODAY=()=>todayKst();
type NavDestination='home'|'words'|'films'|'memorize'|'writing';
const navItems=[
 {key:'home',icon:HomeIcon,label:'학습 홈',mobile:'홈',anchor:'learning-home',sub:'학습 안내 · 콘텐츠 현황'},
 {key:'words',icon:AudioLines,label:'단어·문장 사다리',mobile:'단어 사다리',anchor:'course-list',sub:'강세 · 일상 · 주제별 단어',count:vocabularyLessons.length+1+ladderSections.reduce((n,s)=>n+s.lessons.length,0)},
 {key:'films',icon:Clapperboard,label:'영화 영어',mobile:'영화 영어',anchor:'course-cinema',sub:'영화별 표현 · 실전 대화',count:publicMovieSections.length,unit:'편'},
 {key:'memorize',icon:ClipboardCheck,label:'암기·복습',mobile:'암기·복습',anchor:'memory-practice',sub:'3문장 기억하고 말하기'},
 {key:'writing',icon:PenLine,label:'영작 과정',mobile:'영작',anchor:'writing-mission',sub:'추가 과정 · AI 영작 교정'}
] as const;
const movieTitle=(title:string)=>title.split(' (')[0];
function destinationFromHash(anchor:string):NavDestination{
 if(anchor==='memory-practice')return 'memorize';
 if(anchor==='writing-mission')return 'writing';
 if(anchor==='course-cinema'||anchor.startsWith('movie-'))return 'films';
 if(anchor==='course-list'||anchor.startsWith('course-'))return 'words';
 return 'home';
}
function isLearningAnchor(anchor:string){return navItems.some(item=>item.anchor===anchor)||anchor==='course-stress'||ladderSections.some(s=>'course-'+s.id===anchor)||publicMovieSections.some(s=>'movie-'+s.id===anchor)}

export default function Home(){
 const [store,setStore]=useState<Store>(initialStore);

 const [person,setPerson]=useState('');
 const [nameInput,setNameInput]=useState('');
 const [section,setSection]=useState<'learn'|'memorize'|'packs'|'wallet'>('learn');
 const [navAnchor,setNavAnchor]=useState('learning-home');
 const [navRevision,setNavRevision]=useState(0);
 const [selectedPack,setSelectedPack]=useState<CourseId>('exam');
 const [pendingPack,setPendingPack]=useState<CourseId|''>('');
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
 const [revealed,setRevealed]=useState<Partial<Record<number,true>>>({});
 const [practiceMatched,setPracticeMatched]=useState(false);
 const [saveError,setSaveError]=useState('');
 const [showToday,setShowToday]=useState(false);
 const lesson=useMemo(()=>lessonFor(date),[date]);
 useEffect(()=>{
  setDate(TODAY());
  try{setStore(safeRead())}catch{setSaveError('저장된 기록을 읽을 수 없어요. 브라우저 설정을 확인해 주세요.')}
  const pack=new URLSearchParams(window.location.search).get('pack');
  if(isCourseId(pack)){
   setSelectedPack(pack);
   setSection('packs');
  }else if(isLearningAnchor(window.location.hash.slice(1))){
   syncHash();
  }
  function syncHash(){
   const course=new URLSearchParams(window.location.search).get('pack');
   if(isCourseId(course)){
    setSelectedPack(course);setSection('packs');setNavAnchor('learning-home');setNavRevision(previous=>previous+1);return;
   }
   const anchor=window.location.hash.slice(1)||'learning-home';
   if(!isLearningAnchor(anchor))return;
   setNavAnchor(anchor);
   setSection(anchor==='memory-practice'?'memorize':'learn');
   setNavRevision(previous=>previous+1);
  }
  window.addEventListener('hashchange',syncHash);
  window.addEventListener('popstate',syncHash);
  return ()=>{window.removeEventListener('hashchange',syncHash);window.removeEventListener('popstate',syncHash)};
 },[]);
 useEffect(()=>{
  if(!navRevision)return;
  const frame=requestAnimationFrame(()=>{
   if(navAnchor==='learning-home'){window.scrollTo({top:0,behavior:'auto'});return}
   const target=document.getElementById(navAnchor);
   if(target instanceof HTMLDetailsElement)target.open=true;
   target?.scrollIntoView({block:'start',behavior:'auto'});
  });
  return ()=>cancelAnimationFrame(frame);
 },[section,navAnchor,navRevision]);
 function goTo(anchor:string){
  const next=anchor==='memory-practice'?'memorize':'learn';
  setNavAnchor(anchor);setSection(next);setNavRevision(previous=>previous+1);
  const url=anchor==='learning-home'?'/':'/#'+anchor;
  if(window.location.pathname+window.location.search+window.location.hash!==url)window.history.pushState(null,'',url);
 }
 useEffect(()=>{
  function syncLocalStorage(event:StorageEvent){

   if(event.key!==STORE_KEY && event.key!==null)return;
   try{setStore(safeRead())}catch{setSaveError('다른 탭의 기록을 불러오지 못했어요.')}
  }
  function refreshDate(){setDate(TODAY())}
  const timer=window.setInterval(refreshDate,30_000);
  window.addEventListener('focus',refreshDate);
  window.addEventListener('storage',syncLocalStorage);
  return ()=>{
   window.clearInterval(timer);
   window.removeEventListener('focus',refreshDate);
   window.removeEventListener('storage',syncLocalStorage);
  };
 },[]);

 // 이 기기에서 마지막으로 고른 학생과, 그 학생의 현재 과정을 다시 연다.
 useEffect(()=>{
  const name=savedPerson();
  if(person||!name||!store.people.includes(name))return;
  setPerson(name);
  const course=store.activeCourse[`profile:${name}`];
  if(isCourseId(course)&&!new URLSearchParams(window.location.search).get('pack'))setSelectedPack(course);
 },[person,store]);

 async function updateStore(change:(previous:Store)=>Store){

  function write(){
   const previous=safeRead();
   const next=change(previous);
   if(next===previous){setStore(previous);return false}
   localStorage.setItem(STORE_KEY,JSON.stringify(next));
   setStore(next);
   setSaveError('');
   return true;
  }
  try{
   return navigator.locks ? await navigator.locks.request(STORE_KEY,write) : write();
  }catch{
   setSaveError('기록을 저장하지 못했어요. 브라우저 저장 설정을 확인해 주세요.');
   return false;
  }
 }

 const record=store.records[person]?.[date]??DEFAULT_RECORD;
 useEffect(()=>{setWriting(record.writing||'');setFeedback(record.correction||null);setAnswers(['','','']);setIncorrectAnswers([]);setRevealed({});setPracticeMatched(false);setTestOpen(false);setError('')},[person,date]); // eslint-disable-line react-hooks/exhaustive-deps
 useEffect(()=>{
  setAudioError('');
  return ()=>{
   const audio=activeAudio.current;
   activeAudio.current=null;
   audio?.pause();
  };
 },[person,date,section]);

 useEffect(()=>{
  ['word','1','2','3'].forEach(clip=>preloadClip(`/audio/en-us/v1/${lesson.word}/${clip}.mp3`));
 },[lesson.word]);

 function playPronunciation(clip:string){
  activeAudio.current?.pause();
  setAudioError('');
  const audio=new Audio(clipUrl(`/audio/en-us/v1/${lesson.word}/${clip}.mp3`));
  activeAudio.current=audio;
  const showAudioError=()=>{
   if(activeAudio.current===audio){
    setAudioError('발음 음원을 재생하지 못했어요. 연결을 확인하고 다시 눌러 주세요.');
   }
  };
  audio.addEventListener('error',showAudioError,{once:true});
  void audio.play().catch(showAudioError);
 }
 function balanceFor(previous:Store,person:string){
  const days=Object.hasOwn(previous.records,person)?previous.records[person]:{};
  const total=Object.values(days).reduce((sum,item)=>sum+earnedForDay(item),0);
  return total-(Object.hasOwn(previous.payouts,person)?previous.payouts[person]:0);
 }

 const todayAmount=earnedForDay(record);
 const theme=Object.hasOwn(store.themes,person)?store.themes[person]:'indigo';

 async function join(){
  const name=nameInput.trim().slice(0,24);
  if(!name)return;
  if(!store.people.includes(name)){
   const saved=await updateStore(previous=>previous.people.includes(name)?{...previous}:{...previous,people:[...previous.people,name]});
   if(!saved)return;
  }
  choosePerson(name);
 }
 function choosePerson(name:string){
  keepPerson(name);
  setPerson(name);
  const course=store.activeCourse[`profile:${name}`];
  if(isCourseId(course))setSelectedPack(course);
  if(section!=='packs'&&section!=='memorize')setSection('learn');
 }
 function leavePerson(){
  keepPerson('');
  setPerson('');
 }

 function savePastPractice(target:string,draft:string,correction:Correction){
  if(!person||target>=TODAY())return Promise.resolve(false);
  return updateStore(previous=>previous.people.includes(person)
   ?withMission(previous,person,target,day=>{
      const writable=practiceMode(TODAY(),target,Boolean(day.correction||day.writingAward))==='catch-up';
      if(!writable)return day;
      return {...day,writing:draft,correction,writingAward:qualifiesForWriting(draft,lessonFor(target).word)};
    }):previous);
 }

 async function correct(){
  const draft=writing.trim();
  if(working||!canRequestCorrection(draft))return;
  setError('');
  setWorking(true);
  try{
   const response=await fetch('/api/correct',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({word:lesson.word,sentence:draft})});
   const data=await response.json();
   if(!response.ok){setError(data.error||'교정이 실패했습니다.');return}
   const saved=await updateStore(previous=>withMission(previous,person,date,day=>({...day,writing:draft,correction:data,writingAward:day.writingAward||qualifiesForWriting(draft,lesson.word)})));
   if(saved)setFeedback(data);
  }catch{setError('네트워크 오류가 발생했습니다.')}finally{setWorking(false)}
 }
 function editMemoryAnswer(index:number,value:string){
  setAnswers(previous=>previous.map((answer,i)=>i===index?value:answer));
  setIncorrectAnswers(previous=>previous.filter(i=>i!==index));
 }

 async function toggleMemoryHint(index:number){
  if(revealed[index]){setRevealed(previous=>({...previous,[index]:undefined}));return}
  const id=`sample-${index}`;
  const saved=await updateStore(previous=>{
   const next=withMission(previous,person,date,day=>addHint(day,id));
   return next===previous?{...previous}:next;
  });
  if(saved)setRevealed(previous=>({...previous,[index]:true}));
 }

 function checkMemory(){
  const incorrect=lesson.examples.flatMap((example,i)=>normalizeSentence(answers[i]??'')===normalizeSentence(example.english)?[]:[i]);
  setIncorrectAnswers(incorrect);
  setRevealed({});
  if(incorrect.length===0){
   setPracticeMatched(true);
   setTestOpen(false);
  }
 }
 function openPack(pack:CourseId){
  setSelectedPack(pack);
  setSection('packs');
  setNavAnchor('learning-home');setNavRevision(previous=>previous+1);
  const url='/?pack='+encodeURIComponent(pack);
  if(window.location.pathname+window.location.search+window.location.hash!==url)window.history.pushState(null,'',url);
  if(person)void updateStore(previous=>{
   const owner=`profile:${person}`;
   return previous.activeCourse[owner]===pack?previous:{...previous,activeCourse:{...previous.activeCourse,[owner]:pack}};
  });
 }

 const selfStudy = section==='packs' && isBusinessCourse(selectedPack);
 const courseOwner=person?`profile:${person}`:'guest';
 const courseHistoryKey=historyKey(selectedPack);
 const history=store.courseHistory[courseOwner]?.[courseHistoryKey]??{};

 async function saveCourseLesson(day:number,result:CourseRecord){
  const {findCourseLesson,getCourseDay}=await import('@/lib/course-learning');
  const target=findCourseLesson(selectedPack,day);
  if(!target)return false;
  return updateStore(previous=>{
   const ownerHistory=previous.courseHistory[courseOwner]??{};
   const course=ownerHistory[courseHistoryKey]??{};
   const existing=course[day];
   if(isBusinessCourse(selectedPack)){
    const nextDay=getCourseDay(course,result.date);
    if(!nextDay.canStart||nextDay.day!==day)return previous;
   }
   if(existing&&(isBusinessCourse(selectedPack)||existing.date!==result.date||!person||qualifiesForWriting(existing.draft,target.word)))return previous;
   const next={...previous,activeCourse:person?{...previous.activeCourse,[courseOwner]:selectedPack}:previous.activeCourse,courseHistory:{...previous.courseHistory,[courseOwner]:{...ownerHistory,[courseHistoryKey]:{...course,[day]:result}}}};
   return person&&!isBusinessCourse(selectedPack)&&qualifiesForWriting(result.draft,target.word)
    ?withMission(next,person,result.date,record=>record.writingAward?record:{...record,writingAward:true})
    :next;
  });
 }

 function saveCourseRecall(day:number,event:RecallEvent){
  return updateStore(previous=>{
   const ownerHistory=previous.courseHistory[courseOwner];
   const course=ownerHistory?.[courseHistoryKey];
   const lesson=course?.[day];
   if(!course||!lesson||lesson.date>=date||lesson.recall?.completedOn)return previous;
   if(event.type==='help'&&!person&&!isBusinessCourse(selectedPack))return previous;
   const recall=recordRecallEvent(lesson.recall,event,date);
   const next={...previous,courseHistory:{...previous.courseHistory,[courseOwner]:{...ownerHistory,[courseHistoryKey]:{...course,[day]:{...lesson,recall}}}}};
   return event.type==='help'&&!isBusinessCourse(selectedPack)?withMission(next,person,date,record=>addHint(record,`course-${selectedPack}-${day}`)):next;
  });
 }

 function checkCourseCompletion(day:number){

  return updateStore(previous=>{
   const owner=previous.courseHistory[courseOwner];
   const course=owner?.[courseHistoryKey];
   const result=course?.[day];
   if(!owner||!course||!result||result.selfCheckedOn||result.date>date)return previous;
   return {...previous,courseHistory:{...previous.courseHistory,[courseOwner]:{
    ...owner,[courseHistoryKey]:{...course,[day]:{...result,selfCheckedOn:date}},
   }}};
  });
 }

 function recordSelfCheck(name:string,award:MissionAward){
  if(date!==TODAY() || (award==='memory'&&!practiceMatched))return Promise.resolve(false);
  return updateStore(previous=>previous.people.includes(name)?withMission(previous,name,date,day=>day[award]?day:{...day,[award]:true}):previous);
 }

 function copyReport(){
  const txt=`English Loop AI | ${date}\n${person}\n영작 적립: ${record.writingAward?'완료':'미완료'}\n읽기: ${record.reading?'완료':'미완료'}\n암기: ${record.memory?'완료':'미완료'}\n힌트 차감: ${money(hintCost(record))}\n오늘 순적립: ${money(todayAmount)}\n누적 학습 적립금: ${money(balanceFor(store,person))}`;
  navigator.clipboard.writeText(txt).then(()=>setError('학습 기록을 복사했어요.')).catch(()=>setError('복사 권한을 확인해 주세요.'));
 }
 const activeNav:NavDestination=section==='packs'?'writing':section==='memorize'?'memorize':destinationFromHash(navAnchor);
 const primaryNav=navItems.filter(item=>item.key==='home'||item.key==='words'||item.key==='films');
 const secondaryNav=navItems.filter(item=>item.key==='memorize'||item.key==='writing');
 const navButton=(item:typeof navItems[number])=><a key={item.key} href={'/#'+item.anchor} className={'nav-link '+(activeNav===item.key?'active':'')} aria-current={activeNav===item.key?'location':undefined} onClick={event=>{event.preventDefault();goTo(item.anchor)}}><item.icon size={19} aria-hidden="true"/><span className="sidebar-link-text"><b>{item.label}</b><small>{item.sub}</small></span>{'count' in item?<span className="sidebar-count">{item.count}{'unit' in item?item.unit:'개'}</span>:activeNav===item.key?<ChevronRight size={16} aria-hidden="true"/>:null}</a>;

 return <main className="shell" data-student-theme={theme}>
   <aside className="sidebar"><div className="brand"><div className="brand-mark"><TrendingUp size={25}/></div><div><b>english loop<span>.</span></b><small>ENGLISH LADDER</small></div></div>
     <nav aria-label="주요 학습 메뉴" className="sidebar-learning-nav">
       <div className="sidebar-section">LEARN · 핵심 학습</div>
       {primaryNav.map(navButton)}
       <details className="sidebar-film-list"><summary><span><Clapperboard size={15} aria-hidden="true"/> 영화별 바로가기</span><ChevronDown size={15} aria-hidden="true"/></summary><div className="sidebar-film-links">{publicMovieSections.map(film=><a key={film.id} href={'/#movie-'+film.id} aria-current={navAnchor==='movie-'+film.id&&section==='learn'?'location':undefined} onClick={event=>{event.preventDefault();goTo('movie-'+film.id)}}>{movieTitle(film.title)}<small>{film.lessons.length}</small></a>)}</div></details>
       <div className="sidebar-section sidebar-secondary-heading">PRACTICE · 보충 학습</div>
       {secondaryNav.map(navButton)}
     </nav>
     <div className="sidebar-bottom"><div className="tiny-orb">✦</div><p>듣고 따라 말하고,<br/><strong>한 단계씩 성장해요.</strong></p><span>Listen. Speak. Repeat.</span></div>
   </aside>
   <div className="workspace">
    <header className="topbar"><div className="mobile-brand"><GraduationCap size={21}/><b>english loop<span>.</span></b></div><div className="top-left"><span className="status-dot"/> 영어 반복 학습</div><div className="top-actions"><div className="date-display"><CalendarDays size={15}/> {kstHuman(date)}</div>{person?<button className="user-chip" onClick={leavePerson}><span className="avatar">{person.slice(0,1)}</span>{person}<ChevronRight size={14}/></button>:null}</div></header>
    <div className="content" id="learning-home">
      {saveError?<p className="message error" role="alert">{saveError}</p>:null}

      {section==='learn'?<a href="/surprise-words" style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,padding:'14px 18px',marginBottom:16,borderRadius:16,background:'#e4f3eb',color:'#19594e',border:'1px solid #b3cec5'}}><span><strong>반전 영단어 · 생활 속 단어의 두 가지 뜻</strong><br/><small>100개 단어 · 예문 속 반전 뜻 맞혀보기</small></span><ChevronRight size={20} aria-hidden="true"/></a>:null}
      {section==='learn'?<LadderHome/>:null}
      {section==='learn'?<h2 id="writing-mission" className="ladder-mission-title">추가 학습 · 영작하기 미션</h2>:null}
      {person?<label className="student-theme">학생 테마<select value={theme} onChange={event=>{
       const value=event.target.value;
       if(isStudentTheme(value))void updateStore(previous=>({...previous,themes:{...previous.themes,[person]:value}}));
      }}>{Object.entries(studentThemes).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>:null}
      {section==='learn'?<section className="pack-entry" aria-labelledby="pack-entry-title">
       <div className="pack-entry-heading">
        <h2 id="pack-entry-title">추가 영작 과정</h2>
        <span>무료 데모</span>
       </div>
       <form className="pack-entry-form" onSubmit={event=>{
        event.preventDefault();
        if(!pendingPack)return;
        openPack(pendingPack);
        setPendingPack('');
       }}>
        <label htmlFor="pack-entry-select">영작 과정 선택</label>
        <div className="pack-entry-controls">
         <select id="pack-entry-select" value={pendingPack} aria-describedby={pendingPack?'pack-entry-description':undefined} onChange={event=>{
          const value=event.target.value;
          setPendingPack(isCourseId(value)?value:'');
         }}>
          <option value="" disabled>과정을 선택하세요</option>
          {courseIds.map(id=><option key={id} value={id}>{courseCatalog[id].title}</option>)}
         </select>
         <button type="submit" className="primary" disabled={!pendingPack}>과정 열기</button>
        </div>
        {pendingPack?<p id="pack-entry-description">{courseCatalog[pendingPack].description}</p>:null}
       </form>
       {!person?<p>단어 하나로 영작하면 AI가 교정 문장과 예문 두 개를 만들어 줘요.</p>:null}
      </section>:null}
      {section==='packs'?<>
       <button type="button" className="secondary pack-entry-back" onClick={()=>goTo('writing-mission')}><ArrowLeft size={16} aria-hidden="true"/> 과정 선택</button>

       <SentenceCourse key={`${courseOwner}-${selectedPack}`} course={selectedPack} date={date} history={history} onSave={saveCourseLesson} onRecall={saveCourseRecall} onComplete={checkCourseCompletion} earnsRewards={Boolean(person)&&!selfStudy} writingAward={Boolean(record.writingAward)}/>
      </>:!person?<><div className="intro" id={section==='memorize'?'memory-practice':undefined}><span className="eyebrow">{section==='memorize'?'RECALL & PRACTICE':'WELCOME TO YOUR ENGLISH JOURNEY'}</span><h1>{section==='memorize'?<>암기·복습<br/><em>기억하고 말해 보세요.</em></>:<>매일 한 단어,<br/><em>조금씩 더 자신 있게.</em></>}</h1><p>{section==='memorize'?'체험용 별명으로 시작하면 오늘의 세 문장을 확인하고 복습할 수 있어요.':'직접 영작하고, AI에게 교정받고, 세 문장을 내 것으로 만들어 보세요.'}</p></div><div className="login-card"><div className="round-icon"><Users size={24}/></div><h2>내 학습 시작하기</h2><p>체험용 별명을 입력해 주세요. 실제 학생 정보는 입력하지 마세요.</p><div className="inline-form"><input aria-label="체험용 별명" placeholder="체험용 별명을 입력하세요" value={nameInput} onChange={e=>setNameInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&join()} maxLength={24}/><button className="primary" onClick={join}>학습 시작 <ChevronRight size={18}/></button></div>{store.people.length>0?<div className="known-people"><span>내 학습 기록</span>{store.people.map(p=><button key={p} onClick={()=>choosePerson(p)}><span className="avatar">{p.slice(0,1)}</span> {p}<ChevronRight size={14}/></button>)}</div>:null}<p className="privacy-hint"><LockKeyhole size={14}/> 새 학습 기록은 이 브라우저에만 저장됩니다.</p></div></>:
      <><div className="intro compact" id={section==='memorize'?'memory-practice':undefined}><span className="eyebrow">YOUR DAILY LEARNING ROUTINE</span><div className="heading-row"><div><h1>{person}, 오늘도 <em>한 걸음!</em> <span className="flower">✳</span></h1><p>작은 연습이 모여 큰 실력이 돼요. 오늘의 문장을 완성해 볼까요?</p></div><div className="intro-badge"><span>이번 학습</span><strong>{lesson.rank.toString().padStart(2,'0')} <small>/ 5</small></strong></div></div></div>
      {section==='learn'?<><PastPractice key={person} today={date} records={store.records[person]??{}} onSave={savePastPractice}/><div className="section-heading"><span className="step-pill">STEP 01</span><h2>오늘의 단어</h2><span className="subtle">하루 한 단어</span></div>{audioError?<p role="alert" className="message error">{audioError}</p>:null}<WordCard word={lesson.word} meaning={lesson.meaning} tag={`수능 어휘 샘플 · ${lesson.rank}위`} pronunciation={lesson.pronunciation} related={lesson.derivations} onPlay={()=>playPronunciation('word')}/>
        <div className="section-heading space-top"><span className="step-pill">STEP 02</span><h2>나만의 영어 문장 만들기</h2></div><div className="panel"><div className="panel-top"><div><strong>오늘의 단어를 활용해 영작해 보세요.</strong><p>오늘의 단어를 포함해 영어 5단어 이상 쓰고 교정을 받으면 하루 한 번 500원이 적립돼요.</p></div><PenLine size={23} className="muted-icon"/></div><textarea className="writing-input" aria-label="오늘의 영작" placeholder={`예) I perceive...\n\n${lesson.word}를 활용해 자유롭게 문장을 완성해 보세요.`} value={writing} onChange={e=>setWriting(e.target.value)} maxLength={650}/><div className="action-row"><span>영어 {englishWords(writing).length}단어 · 적립 기준 5단어</span><button className="primary" disabled={!canRequestCorrection(writing)||working} onClick={correct}><Sparkles size={17}/>{working?'교정 중...':'AI 영작 교정받기'}<ChevronRight size={16}/></button></div>{error?<div role="alert" className="message error">{error}</div>:null}{feedback?<div className="feedback"><div className="feedback-title"><CheckCircle2 size={18}/> AI 교정 피드백</div><div className="feedback-grid"><div><span>문법 교정</span><p>{feedback.corrected}</p></div><div><span>더 자연스럽게</span><p>{feedback.natural}</p></div><div><span>우리말 해석</span><p>{feedback.korean}</p></div><div><span>이렇게 배워요</span><p>{feedback.explanation}</p></div></div></div>:null}</div>
        <div className="section-heading space-top"><span className="step-pill">STEP 03</span><h2>오늘의 핵심 3문장</h2><span className="subtle">듣고, 읽고, 기억하기</span></div><div className="examples">{lesson.examples.map((ex,i)=><div className="example" key={ex.english}><span className="example-no">{String(i+1).padStart(2,'0')}</span><div><strong>{ex.english}</strong><p>{ex.korean}</p></div><button aria-label={`${i+1}번 문장 듣기`} className="listen" onClick={()=>playPronunciation(String(i+1))}><Headphones size={19}/></button></div>)}</div><div className="bottom-actions"><button className="secondary" onClick={copyReport}><Send size={17}/> 학습 기록 복사</button><button className="primary" onClick={()=>goTo('memory-practice')}>암기 테스트 하러 가기 <ChevronRight size={17}/></button></div></>:
      section==='memorize'?<><div className="section-heading"><span className="step-pill">STEP 04</span><h2>3문장 암기 도전</h2></div><div className="panel challenge"><div className="round-icon"><ClipboardCheck size={27}/></div><h2>이제 내 문장으로 만들어 볼까요?</h2><p>한국어 뜻을 보고 세 문장을 연습하세요. 세 문장을 모두 맞히면 직접 암기 완료를 기록할 수 있어요.</p><div className="progress-line"><span>암기 미션</span><strong>{record.memory?'완료!':'도전 중'}</strong></div><div className="progress-track"><div style={{width:record.memory?'100%':'0%'}}/></div>{!testOpen&&!record.memory?<button className="primary wide" onClick={()=>{setTestOpen(true);setError('')}}>암기 테스트 시작 <ChevronRight size={17}/></button>:null}{record.memory?<div className="success"><CheckCircle2 size={19}/> 세 문장 암기 완료 · 1,500원 적립</div>:null}</div>
       {practiceMatched&&!record.memory?<p className="message" role="status">세 문장을 기준 문장과 맞게 썼어요. 소리 내어 말한 뒤 아래에서 암기 완료를 눌러 주세요.</p>:null}
       {testOpen&&!record.memory?<div className="panel test-panel">
        {lesson.examples.map((ex,i)=>{
         const incorrect=incorrectAnswers.includes(i);
         const hintOpen=Boolean(revealed[i]);
         const hintId=`memory-hint-${i}`;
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
           <button type="button" className="secondary" aria-expanded={hintOpen} aria-controls={hintId} onClick={()=>void toggleMemoryHint(i)}>힌트{record.hintIds?.includes(`sample-${i}`)?' 다시 보기':' · 100원 차감'}</button>
          </div>
          <div className="memory-reveal" id={hintId} hidden={!hintOpen}>
           <span>순서를 섞은 단어·구문</span>
           <ul lang="en">{ex.memoryHints.map(phrase=><li key={phrase}>{phrase}</li>)}</ul>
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
       <div className="panel tasks"><h2>스스로 학습 체크</h2>
        <p>오늘의 세 문장을 소리 내어 읽었다면 읽기 완료를 눌러 주세요.</p>
        <div className="bottom-actions">
         <button type="button" className="secondary" disabled={!!record.reading} onClick={()=>void recordSelfCheck(person,'reading')}>{record.reading?'읽기 완료 ✓':'읽기 완료 기록'}</button>
         <button type="button" className="primary" disabled={!!record.memory||!practiceMatched} onClick={()=>void recordSelfCheck(person,'memory')}>{record.memory?'암기 완료 ✓':'암기 완료 기록'}</button>
        </div>

       </div></>:
      <><div className="section-heading"><h2>나의 영어 적립금</h2></div>
       <div className="wallet-hero"><div><span>누적 학습 적립금</span><strong>{money(balanceFor(store,person))}</strong></div><Wallet size={42}/></div>
       <div className="panel">
        <div className="task-head"><h2>오늘 적립 내역</h2><span>{date}</span></div>
        {[
         ['5단어 이상 영작',record.writingAward,500],
         ['소리 내어 읽기 · 완료 체크',record.reading,500],
         ['세 문장 암기 · 완료 체크',record.memory,1500],
        ].map(([label,done,amount])=><div className="reward-line" key={String(label)}><span>{label}</span><b>{done?'+'+money(Number(amount)):'미완료'}</b></div>)}
        <div className="reward-line"><span>힌트 차감</span><b>{hintCost(record)?'-'+money(hintCost(record)):'0원'}</b></div>
        <div className="reward-total"><span>오늘 순적립</span><b>{money(todayAmount)}</b></div>
        {error?<p role="status">{error}</p>:null}
       </div>
       <div className="bottom-actions"><button className="secondary" onClick={copyReport}><Send size={17}/> 적립금 내역 복사</button></div>
      </>}
      </>}
      {section==='learn'?<VisitCounter/>:null}
      <SiteFooter/>
    </div>
    <nav aria-label="모바일 학습 메뉴" className="mobile-nav">{navItems.map(item=><a key={item.key} href={'/#'+item.anchor} className={activeNav===item.key?'selected':''} aria-current={activeNav===item.key?'location':undefined} onClick={event=>{event.preventDefault();goTo(item.anchor)}}><item.icon size={20} aria-hidden="true"/><small>{item.mobile}</small></a>)}</nav>
   </div>
 </main>
}
