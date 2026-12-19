'use client';
import { PastPractice } from './past-practice';
import { practiceMode } from '@/lib/practice-window';
import { SiteFooter } from './site-footer';
import {useEffect,useMemo,useRef,useState} from 'react';
import {clipUrl,preloadClip} from '@/lib/audio-clips';
import {BookOpen,ChevronRight,CheckCircle2,Headphones,PenLine,Wallet,GraduationCap,ArrowLeft,CalendarDays,Send,Sparkles,ShieldCheck,RotateCcw,ClipboardCheck,Coins,Menu,Users,Check,LockKeyhole} from 'lucide-react';
import {lessonFor,todayKst,normalizeSentence} from '@/lib/lesson';
import dynamic from 'next/dynamic';
import type {CourseHistory,CourseId,CourseRecord,RecallEvent,StudySentence} from '@/lib/course-learning';
import {recordRecallEvent} from '@/lib/course-recall';
import {useDeviceSync} from './use-device-sync';
import {WordCard} from './word-card';
import {ParentDashboard,type AnswerSet,type ParentPin,type PayoutReceipt} from './parent-dashboard';
import {courseCatalog,courseHistoryKey as historyKey,courseIds,isBusinessCourse,isCourseId,COURSE_LENGTH} from '@/lib/course-catalog';
import {addHint,canRequestCorrection,earnedForDay,englishWords,hintCost,qualifiesForWriting,type MissionAward,type RewardDay} from '@/lib/study-rewards';
import {isStudentTheme,studentThemes,type StudentTheme} from '@/lib/student-themes';

const SentenceCourse=dynamic(()=>import('./sentence-course').then(module=>module.SentenceCourse),{loading:()=> <p role="status">영작 과정을 불러오는 중이에요.</p>});

type Missions=RewardDay&{writing:string;tomorrowText?:string;correction?:Correction};
type Correction={corrected:string;natural:string;korean:string;explanation:string;storyExamples?:StudySentence[]};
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
function readLocal():Store{
 try{return safeRead()}catch{return initialStore}
}
function savedPerson(){
 try{return localStorage.getItem(PERSON_KEY)??''}catch{return ''}
}
function keepPerson(name:string){
 try{if(name)localStorage.setItem(PERSON_KEY,name);else localStorage.removeItem(PERSON_KEY)}catch{}
}
const TODAY=()=>todayKst();
export default function Home(){
 const [store,setStore]=useState<Store>(initialStore);
 const sync = useDeviceSync(setStore, initialStore, readLocal);
 const [syncCode,setSyncCode]=useState('');
 const [pairToken,setPairToken]=useState('');
 const [person,setPerson]=useState('');
 const [nameInput,setNameInput]=useState('');
 const [section,setSection]=useState<'learn'|'memorize'|'packs'|'wallet'|'parent'>('learn');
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
  }
 },[]);
 useEffect(()=>{
  function syncLocalStorage(event:StorageEvent){
   if(sync.mode==='connected'||sync.mode==='empty')return;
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
 },[sync.mode]);

 // 이 기기에서 마지막으로 고른 학생과, 그 학생의 현재 과정을 다시 연다.
 useEffect(()=>{
  const name=savedPerson();
  if(person||!name||sync.mode==='loading'||sync.mode==='empty'||!store.people.includes(name))return;
  setPerson(name);
  const course=store.activeCourse[`profile:${name}`];
  if(isCourseId(course)&&!new URLSearchParams(window.location.search).get('pack'))setSelectedPack(course);
 },[person,store,sync.mode]);

 // QR로 들어온 임시 연결권은 주소창에서 바로 지우고, 확인을 받은 뒤 연결한다.
 useEffect(()=>{
  function readPair(){
   const token=new URLSearchParams(window.location.hash.slice(1)).get('pair');
   if(!token)return;
   setPairToken(token);
   window.history.replaceState(null,'',window.location.pathname+window.location.search);
  }
  readPair();
  window.addEventListener('hashchange',readPair);
  return ()=>window.removeEventListener('hashchange',readPair);
 },[]);

 async function updateStore(change:(previous:Store)=>Store){
  if(sync.mode==='connected'){
   try{
    const saved=await sync.save(change);
    setSaveError('');
    return saved;
   }catch(error){
    setSaveError((error as Error).message);
    return false;
   }
  }
  if(sync.mode==='loading'||sync.mode==='empty'){
   setSaveError('기기 연결 상태를 확인하고 저장을 다시 시도해 주세요.');
   return false;
  }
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
 function playStorySentence(english:string){
  activeAudio.current?.pause();
  setAudioError('');
  if(!('speechSynthesis' in window)){setAudioError('이 기기에서는 예문 읽어주기를 사용할 수 없어요.');return}
  const voice=window.speechSynthesis.getVoices().find(v=>v.localService&&/^en(?:-|_)/i.test(v.lang));
  if(!voice){setAudioError('기기에서 영어 읽어주기 음성을 켜면 예문을 들을 수 있어요.');return}
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(english);
  utterance.voice=voice;
  utterance.lang=voice.lang;
  utterance.rate=0.9;
  window.speechSynthesis.speak(utterance);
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
  if(section!=='packs')setSection('learn');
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
   const response=await fetch('/api/correct',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({word:lesson.word,sentence:draft,storyExamples:true})});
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
  if(person)void updateStore(previous=>{
   const owner=`profile:${person}`;
   return previous.activeCourse[owner]===pack?previous:{...previous,activeCourse:{...previous.activeCourse,[owner]:pack}};
  });
 }
 function courseSummaries(name:string){
  const owner=`profile:${name}`;
  return courseIds.flatMap(id=>{
   const results=Object.entries(store.courseHistory[owner]?.[historyKey(id)]??{}).filter(([day])=>Number(day)<=COURSE_LENGTH);
   const current=store.activeCourse[owner]===id;
   if(!results.length&&!current)return [];
   const lastDate=results.map(([,result])=>result.date).sort().at(-1);
   return [{title:courseCatalog[id].title,done:results.length,total:COURSE_LENGTH,lastDate,current}];
  }).sort((a,b)=>Number(b.current)-Number(a.current));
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
  if(!isBusinessCourse(selectedPack))return Promise.resolve(false);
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

 function approveMission(name:string,award:MissionAward){
  return updateStore(previous=>previous.people.includes(name)?withMission(previous,name,date,day=>day[award]?day:{...day,[award]:true}):previous);
 }

 function recordPayout(name:string,amount:number){
  return updateStore(previous=>{
   if(!previous.people.includes(name)||amount<=0||balanceFor(previous,name)!==amount)return previous;
   const past=Object.hasOwn(previous.payouts,name)?previous.payouts[name]:0;
   const receipts=Object.hasOwn(previous.payoutReceipts,name)?previous.payoutReceipts[name]:[];
   return {...previous,payouts:{...previous.payouts,[name]:past+amount},payoutReceipts:{...previous.payoutReceipts,[name]:[...receipts,{date,amount}]}};
  });
 }

 function parentAnswers(name:string):AnswerSet[]{
  const entries:AnswerSet[]=[{title:'오늘의 단어 · '+lesson.word,sentences:lesson.examples}];
  const courses=store.courseHistory[`profile:${name}`];
  const active=store.activeCourse[`profile:${name}`];
  for(const id of [...courseIds].sort((a,b)=>Number(b===active)-Number(a===active))){
   if(isBusinessCourse(id))continue;
   const history=courses?.[historyKey(id)];
   if(!history)continue;
   const results=Object.entries(history).filter(([day])=>Number(day)<=COURSE_LENGTH).sort((a,b)=>Number(b[0])-Number(a[0]));
   for(const [day,result] of results.slice(0,2)){
    entries.push({title:`${courseCatalog[id].title} · ${day}회 (${result.date})`,sentences:[result.corrected,...result.examples,...result.review]});
   }
  }
  return entries;
 }
 function copyReport(){
  const txt=`English Loop AI | ${date}\n${person}\n영작 적립: ${record.writingAward?'완료':'미완료'}\n읽기: ${record.reading?'보호자 확인':'미확인'}\n암기: ${record.memory?'보호자 확인':'미확인'}\n힌트 차감: ${money(hintCost(record))}\n오늘 순적립: ${money(todayAmount)}\n미지급 잔액: ${money(balanceFor(store,person))}`;
  navigator.clipboard.writeText(txt).then(()=>setError('학습 기록을 복사했어요.')).catch(()=>setError('복사 권한을 확인해 주세요.'));
 }
 const nav=([{key:'learn',icon:BookOpen,label:'오늘 학습'},{key:'memorize',icon:ClipboardCheck,label:'암기 확인'},{key:'packs',icon:BookOpen,label:'영작 과정'},{key:'wallet',icon:Wallet,label:'적립금'}] as const).filter(item=>!selfStudy||item.key==='packs');

 function syncPanel(expand:boolean){
  return <details className="panel device-sync" open={expand||sync.mode==='empty'||undefined}>
       <summary>{sync.mode==='connected'?'보호자 기기 동기화 중':sync.mode==='loading'?'보호자 기기 동기화 · 상태 확인 중':sync.mode==='offline'?'보호자 기기 동기화 · 사용할 수 없음':'보호자 기기 동기화'}</summary>
       <ol className="sync-help">
        <li>보호자 기기와 학생 기기에서 각각 같은 연결 코드를 입력해요.</li>
        <li>처음 한 번만, 기록이 있는 기기에서 ‘이 브라우저 기록으로 시작’을 눌러요.</li>
        <li>학생 기기에서는 학생 이름을 골라야 보호자에게 기록이 보여요.</li>
       </ol>
       {sync.mode==='connected'?<p role="status">마지막 확인 {sync.syncedAt||'-'} <button className="secondary" type="button" onClick={()=>void sync.refresh()}>지금 동기화</button></p>:null}
       {sync.mode==='loading'||sync.mode==='offline'?<p role="status">{sync.mode==='loading'?'서버 상태를 확인하고 있어요.':'서버의 동기화 설정을 확인해 주세요.'} <button className="secondary" type="button" onClick={()=>void sync.refresh()}>다시 시도</button></p>:null}
       {sync.mode==='available'?<form onSubmit={event=>{event.preventDefault();setPerson('');void sync.connect(syncCode.trim());setSyncCode('')}}>
        <label>보호자 연결 코드 <input type="text" autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="XXXX-XXXX-XXXX" value={syncCode} onChange={event=>setSyncCode(event.target.value)} required/></label>
        <button className="secondary" disabled={sync.busy}>이 기기 연결</button>
       </form>:null}
       {sync.mode==='empty'?<>
        <p>기존 기록을 옮기려면 해당 기록이 있는 기기에서 시작해 주세요. 다른 기기에서는 연결만 해 두면 됩니다.</p>
        <button className="secondary" type="button" disabled={sync.busy} onClick={()=>void sync.start(store)}>이 브라우저 기록으로 시작</button>
        <button className="secondary" type="button" disabled={sync.busy} onClick={()=>void sync.start(initialStore)}>빈 기록으로 시작</button>
       </>:null}
       {sync.mode==='connected'||sync.mode==='empty'?<button className="secondary" type="button" disabled={sync.busy} onClick={()=>{setPerson('');void sync.disconnect(safeRead())}}>이 기기 연결 해제</button>:null}
      </details>;
 }
 if(section==='parent')return <ParentDashboard
  syncPanel={<>{syncPanel(sync.mode!=='connected')}</>}
  pin={store.parentPin}
  students={store.people.map(name=>({
   name,balance:balanceFor(store,name),today:store.records[name]?.[date],
   lastPayout:Object.hasOwn(store.payoutReceipts,name)?store.payoutReceipts[name].at(-1):undefined,
   answers:parentAnswers(name),courses:courseSummaries(name),
  }))}
  onPin={pin=>updateStore(previous=>previous.parentPin?previous:{...previous,parentPin:pin})}
  onChangePin={pin=>updateStore(previous=>({...previous,parentPin:pin}))}
  isSynced={sync.mode==='connected'}
  syncedAt={sync.syncedAt} syncError={sync.syncError} onRefresh={sync.refresh}
  saveError={saveError}
  onApprove={approveMission} onPayout={recordPayout} onExit={()=>setSection('learn')}
 />;
 return <main className="shell" data-student-theme={theme}>
   <aside className="sidebar"><div className="brand"><div className="brand-mark"><GraduationCap size={25}/></div><div><b>english loop<span>.</span></b><small>AI LEARNING STUDIO</small></div></div>
     <div className="sidebar-section">MY LEARNING</div>
     <nav>{nav.map(item=><button key={item.key} className={'nav-link '+(section===item.key?'active':'')} onClick={()=>setSection(item.key)}><item.icon size={19}/><span>{item.label}</span>{section===item.key?<ChevronRight size={17}/>:null}</button>)}</nav>
     <div className="sidebar-bottom"><div className="tiny-orb">✦</div><p>매일 한 단어,<br/><strong>영어 실력은 차곡차곡.</strong></p><span>One word. Three sentences.</span></div>
   </aside>
   <div className="workspace">
    <header className="topbar"><div className="mobile-brand"><GraduationCap size={21}/><b>english loop<span>.</span></b></div><div className="top-left"><span className="status-dot"/> 한 달의 영어 습관</div><div className="top-actions">{!selfStudy?<button type="button" className="secondary guardian-entry" onClick={()=>setSection('parent')}><LockKeyhole size={15} aria-hidden="true"/> 보호자</button>:null}<div className="date-display"><CalendarDays size={15}/> {kstHuman(date)}</div>{person?<button className="user-chip" onClick={leavePerson}><span className="avatar">{person.slice(0,1)}</span>{person}<ChevronRight size={14}/></button>:null}</div></header>
    <div className="content">
      {saveError?<p className="message error" role="alert">{saveError}</p>:null}
      {sync.syncError?<p className="message error" role="alert">{sync.syncError}</p>:null}
      {pairToken&&sync.mode!=='loading'?<section className="panel device-invite" aria-label="기기 연결 확인">
       <h2>이 기기를 보호자 기기와 연결할까요?</h2>
       <button type="button" className="primary" disabled={sync.busy} onClick={()=>{setPerson('');void sync.connect({pair:pairToken});setPairToken('')}}>연결하기</button>
       <button type="button" className="secondary" onClick={()=>setPairToken('')}>취소</button>
      </section>:null}
      {syncPanel(false)}
      {person&&!selfStudy?<section className="student-balance" aria-label="학생 적립금">
       <div className="student-balance-amount">
        <span><Wallet size={18} aria-hidden="true"/> 미지급 잔액</span>
        <strong aria-live="polite">{money(balanceFor(store,person))}</strong>
       </div>
       <div className="student-balance-today">
        <span>오늘 순적립 <b aria-live="polite">{money(todayAmount)}</b></span>
        <small>{record.writingAward?'영작 500원 적립 완료':'오늘 단어로 5단어 이상 쓰고 500원에 도전해요.'}</small>
       </div>
       <button className="secondary" type="button" onClick={()=>setSection('wallet')}>내역 보기</button>
      </section>:null}
      {person?<label className="student-theme">학생 테마<select value={theme} onChange={event=>{
       const value=event.target.value;
       if(isStudentTheme(value))void updateStore(previous=>({...previous,themes:{...previous.themes,[person]:value}}));
      }}>{Object.entries(studentThemes).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>:null}
      {section!=='packs'&&(!person||section==='learn')?<section className="pack-entry" aria-labelledby="pack-entry-title">
       <div className="pack-entry-heading">
        <h2 id="pack-entry-title">1개월 영어 영작 과정</h2>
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
       <button type="button" className="secondary pack-entry-back" onClick={()=>setSection('learn')}><ArrowLeft size={16} aria-hidden="true"/> 과정 선택</button>
       {!person&&sync.mode==='connected'?<div className="panel known-people" role="alert"><span>학생을 골라야 보호자에게 기록이 보여요.</span>{store.people.length?store.people.map(name=><button key={name} type="button" className="secondary" onClick={()=>{choosePerson(name);void updateStore(previous=>({...previous,activeCourse:{...previous.activeCourse,[`profile:${name}`]:selectedPack}}))}}>{name}</button>):<button type="button" className="secondary" onClick={()=>setSection('learn')}>학생 이름 만들기</button>}</div>:null}
       <SentenceCourse key={`${courseOwner}-${selectedPack}`} course={selectedPack} date={date} history={history} onSave={saveCourseLesson} onRecall={saveCourseRecall} onComplete={checkCourseCompletion} earnsRewards={Boolean(person)&&!selfStudy} writingAward={Boolean(record.writingAward)}/>
      </>:!person?<><div className="intro"><span className="eyebrow">WELCOME TO YOUR ENGLISH JOURNEY</span><h1>매일 한 단어,<br/><em>조금씩 더 자신 있게.</em></h1><p>직접 영작하고, AI에게 교정받고, 세 문장을 내 것으로 만들어 보세요.</p></div><div className="login-card"><div className="round-icon"><Users size={24}/></div><h2>오늘은 누가 공부하나요?</h2><p>체험용 별명을 입력해 주세요. 실제 학생 정보는 입력하지 마세요.</p><div className="inline-form"><input aria-label="체험용 별명" placeholder="체험용 별명을 입력하세요" value={nameInput} onChange={e=>setNameInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&join()} maxLength={24}/><button className="primary" onClick={join}>학습 시작 <ChevronRight size={18}/></button></div>{store.people.length>0?<div className="known-people"><span>이전에 학습한 학생</span>{store.people.map(p=><button key={p} onClick={()=>choosePerson(p)}><span className="avatar">{p.slice(0,1)}</span> {p}<ChevronRight size={14}/></button>)}</div>:null}<p className="privacy-hint"><LockKeyhole size={14}/> {sync.mode==='connected'?'학습 내역은 연결된 보호자 기기에 동기화됩니다.':'체험판 학습 내역은 이 브라우저에만 저장됩니다.'}</p></div></>:
      <><div className="intro compact"><span className="eyebrow">YOUR DAILY LEARNING ROUTINE</span><div className="heading-row"><div><h1>{person}, 오늘도 <em>한 걸음!</em> <span className="flower">✳</span></h1><p>작은 연습이 모여 큰 실력이 돼요. 오늘의 문장을 완성해 볼까요?</p></div><div className="intro-badge"><span>이번 학습</span><strong>{lesson.rank.toString().padStart(2,'0')} <small>/ 5</small></strong></div></div></div>
      {section==='learn'?<><PastPractice key={person} today={date} records={store.records[person]??{}} onSave={savePastPractice}/><div className="section-heading"><span className="step-pill">STEP 01</span><h2>오늘의 단어</h2><span className="subtle">하루 한 단어</span></div>{audioError?<p role="alert" className="message error">{audioError}</p>:null}<WordCard word={lesson.word} meaning={lesson.meaning} tag={`수능 어휘 샘플 · ${lesson.rank}위`} pronunciation={lesson.pronunciation} related={lesson.derivations} onPlay={()=>playPronunciation('word')}/>
        <div className="section-heading space-top"><span className="step-pill">STEP 02</span><h2>나만의 영어 문장 만들기</h2></div><div className="panel"><div className="panel-top"><div><strong>오늘의 단어를 활용해 영작해 보세요.</strong><p>오늘의 단어를 포함해 영어 5단어 이상 쓰고 교정을 받으면 하루 한 번 500원이 적립돼요.</p></div><PenLine size={23} className="muted-icon"/></div><textarea className="writing-input" aria-label="오늘의 영작" placeholder={`예) I perceive...\n\n${lesson.word}를 활용해 자유롭게 문장을 완성해 보세요.`} value={writing} onChange={e=>setWriting(e.target.value)} maxLength={650}/><div className="action-row"><span>영어 {englishWords(writing).length}단어 · 적립 기준 5단어</span><button className="primary" disabled={!canRequestCorrection(writing)||working} onClick={correct}><Sparkles size={17}/>{working?'교정 중...':'AI 영작 교정받기'}<ChevronRight size={16}/></button></div>{error?<div role="alert" className="message error">{error}</div>:null}{feedback?<div className="feedback"><div className="feedback-title"><CheckCircle2 size={18}/> AI 교정 피드백</div><div className="feedback-grid"><div><span>문법 교정</span><p>{feedback.corrected}</p></div><div><span>더 자연스럽게</span><p>{feedback.natural}</p></div><div><span>우리말 해석</span><p>{feedback.korean}</p></div><div><span>이렇게 배워요</span><p>{feedback.explanation}</p></div></div></div>:null}</div>
        {feedback?.storyExamples?.length===2?<section className="panel space-top" aria-label="내 문장으로 이어지는 연습">
         <div className="panel-top"><div><strong>내 문장으로 이어지는 예문 2개</strong><p>같은 장면을 떠올리며 소리 내어 읽어 보세요.</p></div></div>
         <div className="examples">{feedback.storyExamples.map((ex,i)=><div className="example" key={ex.english}><span className="example-no">{String(i+1).padStart(2,'0')}</span><div><strong>{ex.english}</strong><p>{ex.korean}</p></div><button type="button" aria-label={`이어지는 예문 ${i+1} 듣기`} className="listen" onClick={()=>playStorySentence(ex.english)}><Headphones size={19}/></button></div>)}</div>
         <details className="space-top"><summary>내 문장 다시 떠올리기</summary><p>{feedback.korean}</p><p>오늘의 단어를 넣어 내 문장을 말한 뒤, 정답을 확인해 보세요.</p><details><summary>교정문 보기</summary><p>{feedback.corrected}</p></details></details>
        </section>:feedback?.storyExamples?.length===0?<p role="status">이어지는 예문을 만들지 못했어요. 교정문은 저장됐고, 아래 기본 예문으로 계속 연습할 수 있어요.</p>:null}
        <div className="section-heading space-top"><span className="step-pill">STEP 03</span><h2>오늘의 핵심 3문장</h2><span className="subtle">듣고, 읽고, 기억하기</span></div><div className="examples">{lesson.examples.map((ex,i)=><div className="example" key={ex.english}><span className="example-no">{String(i+1).padStart(2,'0')}</span><div><strong>{ex.english}</strong><p>{ex.korean}</p></div><button aria-label={`${i+1}번 문장 듣기`} className="listen" onClick={()=>playPronunciation(String(i+1))}><Headphones size={19}/></button></div>)}</div><div className="bottom-actions"><button className="secondary" onClick={copyReport}><Send size={17}/> 카카오톡 공유용 복사</button><button className="primary" onClick={()=>setSection('memorize')}>암기 테스트 하러 가기 <ChevronRight size={17}/></button></div></>:
      section==='memorize'?<><div className="section-heading"><span className="step-pill">STEP 04</span><h2>3문장 암기 도전</h2></div><div className="panel challenge"><div className="round-icon"><ClipboardCheck size={27}/></div><h2>이제 내 문장으로 만들어 볼까요?</h2><p>한국어 뜻을 보고 세 문장을 연습하세요. 읽기·암기 적립은 보호자가 직접 확인한 뒤 기록돼요.</p><div className="progress-line"><span>암기 미션</span><strong>{record.memory?'완료!':'도전 중'}</strong></div><div className="progress-track"><div style={{width:record.memory?'100%':'0%'}}/></div>{!testOpen&&!record.memory?<button className="primary wide" onClick={()=>{setTestOpen(true);setError('')}}>암기 테스트 시작 <ChevronRight size={17}/></button>:null}{record.memory?<div className="success"><CheckCircle2 size={19}/> 보호자가 세 문장 암기를 확인했어요. +1,500원 적립</div>:null}</div>
       {practiceMatched&&!record.memory?<p className="message" role="status">세 문장을 기준 문장과 맞게 썼어요. 소리 내어 외운 뒤 보호자에게 확인받으세요.</p>:null}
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
       <div className="panel tasks"><h2>보호자 확인 미션</h2>
        <p>세 문장을 크게 읽거나 외워서 보호자 앞에서 말해 보세요.</p>
        <p>읽기 {record.reading?'확인 완료':'확인 대기'} · 암기 {record.memory?'확인 완료':'확인 대기'}</p>
       </div></>:
      <><div className="section-heading"><h2>나의 영어 적립금</h2></div>
       <div className="wallet-hero"><div><span>미지급 잔액</span><strong>{money(balanceFor(store,person))}</strong></div><Wallet size={42}/></div>
       <div className="panel">
        <div className="task-head"><h2>오늘 적립 내역</h2><span>{date}</span></div>
        {[
         ['5단어 이상 영작',record.writingAward,500],
         ['소리 내어 읽기 · 보호자 확인',record.reading,500],
         ['세 문장 암기 · 보호자 확인',record.memory,1500],
        ].map(([label,done,amount])=><div className="reward-line" key={String(label)}><span>{label}</span><b>{done?'+'+money(Number(amount)):'미완료'}</b></div>)}
        <div className="reward-line"><span>힌트 차감</span><b>{hintCost(record)?'-'+money(hintCost(record)):'0원'}</b></div>
        <div className="reward-total"><span>오늘 순적립</span><b>{money(todayAmount)}</b></div>
        {error?<p role="status">{error}</p>:null}
       </div>
       <div className="bottom-actions"><button className="secondary" onClick={copyReport}><Send size={17}/> 적립금 내역 복사</button></div>
      </>}
      </>}
      <SiteFooter/>
    </div>
    {person?<div className="mobile-nav">{nav.map(item=><button key={item.key} className={section===item.key?'selected':''} onClick={()=>setSection(item.key)}><item.icon size={20}/><small>{item.label}</small></button>)}</div>:null}
   </div>
 </main>
}
