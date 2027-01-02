import { LadderArt } from './ladder-art';
import surpriseWords from '@/lib/surprise-words.json';
import { LadderProgressPanel } from './ladder-progress-panel';
import { twoSoundClips, twoSoundWords } from '@/lib/two-sounds';
import { movieDetails } from '@/lib/movie-learning';
import { ladderDetails } from '@/lib/ladder-detail';
import { vocabularyLessons } from '@/lib/vocabulary-lessons';
import { ladderSections, publicMovieSections, allLadderLessons } from '@/lib/ladder-data';
import { ArrowUpRight, AudioLines, BookOpen, Clapperboard, Headphones, MessagesSquare, Repeat2, Sparkles, Target, TrendingUp } from 'lucide-react';

const movieNumber=String(ladderSections.length+2).padStart(2,"0");
const topicIcons = [Headphones, MessagesSquare, BookOpen, TrendingUp, Target];
const stressCount=vocabularyLessons.length+1;
const vocabularyCount=stressCount+ladderSections.reduce((sum,s)=>sum+s.lessons.length,0);
const vocabularySteps=stressCount*6+ladderSections.flatMap(s=>s.lessons).reduce((sum,l)=>sum+l.steps.length,0);
const publicMovieLessons=[...new Map(publicMovieSections.flatMap(s=>s.lessons).map(l=>[l.id,l])).values()];
const movieSteps=publicMovieLessons.reduce((sum,l)=>sum+l.steps.length,0);
const mp3Count=stressCount*15+allLadderLessons.reduce((sum,l)=>sum+l.steps.length+1+(ladderDetails[l.id]?2:0)+(movieDetails[l.id]?1:0),0)+twoSoundWords.length*twoSoundClips.length;
const movieCards=publicMovieSections.reduce((sum,s)=>sum+s.lessons.length,0);
const courses=[
  {id:'stress',label:'명사·동사 강세',count:stressCount,icon:AudioLines},
  ...ladderSections.map((s,i)=>({id:s.id,label:s.title.split(' · ')[0],count:s.lessons.length,icon:topicIcons[i]??Sparkles})),
  {id:'cinema',label:'영화 영어',count:publicMovieSections.length,icon:Clapperboard},
];
const openCourse=(id:string)=>{const target=document.getElementById('course-'+id);if(target instanceof HTMLDetailsElement)target.open=true};


export function LadderHome(){
  return <section className="ladder-home" aria-labelledby="ladder-title">
    <div className="ladder-hero ladder-home-hero">
      <div className="ladder-hero-main">
        <span className="ladder-eyebrow"><Repeat2 size={15} aria-hidden="true"/> ENGLISH LOOP · 영어 반복 학습</span>
        <h1 id="ladder-title">English <em>Ladder.</em></h1>
        <h2>단어 하나, 문장 하나.<br/>매일 한 계단씩 올라가요.</h2>
        <p>듣고, 따라 말하고, 문장을 키우고, 다시 복습하세요. 영어가 자연스럽게 입에 붙을 때까지.</p>
        <a className="ladder-start" href="/vocabulary/protest">첫 번째 레슨 protest 시작 <ArrowUpRight size={18} aria-hidden="true"/></a>
        <a className="ladder-skip" href="#course-list">모든 과정 보기 ↓</a>
      </div>
      <div className="ladder-hero-demo" aria-label="단어를 확장하는 문장 사다리 예시">
        <LadderArt word="protest"/>
        <div className="ladder-demo-label"><AudioLines size={20} aria-hidden="true"/> LISTEN · SPEAK · REPEAT</div>
        <div className="ladder-demo-step"><small>01 · WORD</small><strong>protest</strong></div>
        <div className="ladder-demo-step"><small>02 · PHRASE</small><strong>student protest</strong></div>
        <div className="ladder-demo-step"><small>03 · SENTENCE</small><strong>Students joined the protest.</strong></div>

      </div>
      <div className="ladder-overview" aria-label="English Ladder 학습 콘텐츠 현황">
        <a className="ladder-stat-card" href="#course-list"><span className="stat-caption"><BookOpen size={18} aria-hidden="true"/> 단어 레슨</span><strong>{vocabularyCount}<small>개</small></strong><span className="stat-detail">강세 {stressCount} · 주제별 {vocabularyCount-stressCount}</span></a>
        <a className="ladder-stat-card" href="#course-list"><span className="stat-caption"><TrendingUp size={18} aria-hidden="true"/> 문장 연습 단계</span><strong>{vocabularySteps+movieSteps}<small>단계</small></strong><span className="stat-detail">단어 {vocabularySteps} · 영화 {movieSteps}</span></a>
        <a className="ladder-stat-card" href="/vocabulary/project"><span className="stat-caption"><Headphones size={18} aria-hidden="true"/> 미국식 영어 MP3</span><strong>{mp3Count}<small>개</small></strong><span className="stat-detail">기존·신규 음원 포함 · 들어보기 ↗</span></a>
        <a className="ladder-stat-card" href="#course-cinema"><span className="stat-caption"><Clapperboard size={18} aria-hidden="true"/> 영화 영어 과정</span><strong>{publicMovieSections.length}<small>편</small></strong><span className="stat-detail">{movieCards}개 카드 · 고유 표현 {publicMovieLessons.length}개</span></a>
      </div>
    </div>
    <LadderProgressPanel/>
    <nav className="ladder-course-quick" aria-label="학습 과정 바로가기">
      <div className="ladder-course-quick-intro"><strong>원하는 과정으로 바로 시작</strong><span>각 과정 카드를 눌러 단어를 골라 보세요.</span></div>
      <div className="ladder-course-quick-grid">{courses.map(({id,label,count,icon:Icon})=><a key={id} href={'#course-'+id} onClick={()=>openCourse(id)}><Icon aria-hidden="true" size={19}/><span>{label}<small>{count}{id==='cinema'?'편':'개'}</small></span><ArrowUpRight size={14} aria-hidden="true"/></a>)}<a href="/surprise-words"><Sparkles size={19} aria-hidden="true"/><span>반전 영단어<small>{surpriseWords.length}개</small></span><ArrowUpRight size={14} aria-hidden="true"/></a><a href="/two-sounds"><AudioLines size={19} aria-hidden="true"/><span>한 단어 두 소리<small>{twoSoundWords.length}개</small></span><ArrowUpRight size={14} aria-hidden="true"/></a></div>
      <a className="ladder-writing-link" href="#writing-mission">추가 학습 · 영작하기 미션 ↓</a>
    </nav>
    <div className="ladder-flow ladder-home-flow"><span><Headphones size={18}/> 듣기</span><span><MessagesSquare size={18}/> 따라 말하기</span><span><TrendingUp size={18}/> 문장 확장</span><span><Repeat2 size={18}/> 반복 복습</span></div>
    <div id="course-list" className="ladder-section-heading"><div><small className="ladder-section-kicker">CHOOSE YOUR LADDER</small><h2>주제별 English Ladder</h2></div><small>카드를 눌러 예시부터 시작해 보세요 · {ladderSections.length+publicMovieSections.length+3}개 테마</small></div>
    <div className="ladder-category-grid">
    <details id="course-stress" className="ladder-category">
      <summary><span className="ladder-number"><AudioLines size={21} aria-hidden="true"/><b>01</b></span><span><strong>명사와 동사 · 강세가 바뀌는 단어</strong><small>11개 단어 · 명사와 동사의 발음 비교</small><span className="ladder-card-example"><b>PROtest → proTEST</b><em>Students joined the protest.</em></span></span><span className="ladder-count">11</span></summary>
      <div className="ladder-category-body">
        <a className="vocabulary-entry" href="/vocabulary/protest"><span>강세 레슨 01</span><strong>protest</strong><small>항의·시위 / 항의하다 · 6단계 문장 사다리</small></a>
        <nav className="vocabulary-list" aria-label="명사와 동사로 배우는 단어"><ul>{vocabularyLessons.map(lesson=><li key={lesson.word}><a href={`/vocabulary/${lesson.word}`}><span>{lesson.no}</span><strong>{lesson.word}</strong><small>{lesson.meaning}</small></a></li>)}</ul></nav>
      </div>
    </details>
    {ladderSections.map((section,i)=>{const Icon=topicIcons[i]??Sparkles;return <details key={section.id} id={'course-'+section.id} className="ladder-category" data-topic={section.id}>
      <summary><span className="ladder-number"><Icon size={21} aria-hidden="true"/><b>{String(i+2).padStart(2,'0')}</b></span><span><strong>{section.title}</strong><small>{section.desc} · 발음·짝꿍 표현·실수 교정</small><span className="ladder-card-example"><b>{section.lessons[0].word} · {section.lessons[0].meaning}</b><em>{section.lessons[0].steps[0].english}</em></span></span><span className="ladder-count">{section.lessons.length}</span></summary>
      <div className="ladder-category-body"><ul className="ladder-word-grid">{section.lessons.map(lesson=><li key={lesson.id}><a href={`/ladder/${lesson.id}`}><strong>{lesson.word}</strong><small>{lesson.meaning}</small></a></li>)}</ul></div>
    </details>})}
    <details id="course-surprise" className="ladder-category" data-topic="learning">
      <summary><span className="ladder-number"><Sparkles size={21} aria-hidden="true"/><b>NEW</b></span><span><strong>반전 영단어 · 아는 단어의 새로운 뜻</strong><small>{surpriseWords.length}개 단어 · {surpriseWords.length*2}개 예문 · 반전 퀴즈</small><span className="ladder-card-example"><b>iron · 철 → 다림질하다</b><em>I iron my shirt.</em></span></span><span className="ladder-count">{surpriseWords.length}</span></summary>
      <div className="ladder-category-body"><a className="vocabulary-entry" href="/surprise-words"><span>WORD DISCOVERY</span><strong>반전 영단어 시작 ↗</strong><small>생활 주제 10개 · 익숙한 뜻과 반전 뜻을 비교해요.</small></a></div>
    </details>
    <details id="course-two-sounds" className="ladder-category" data-topic="communication">
      <summary><span className="ladder-number"><AudioLines size={21} aria-hidden="true"/><b>NEW</b></span><span><strong>한 단어 두 소리 · 소리가 바뀌면 뜻도 바뀌어요</strong><small>{twoSoundWords.length}개 단어 · 미국식 음성 · 소리 퀴즈</small><span className="ladder-card-example"><b>tear · 눈물 /tɪr/ → 찢다 /ter/</b><em>Don&apos;t shed a tear if you tear your jeans.</em></span></span><span className="ladder-count">{twoSoundWords.length}</span></summary>
      <div className="ladder-category-body"><a className="vocabulary-entry" href="/two-sounds"><span>TWO SOUNDS</span><strong>한 단어 두 소리 시작 ↗</strong><small>{twoSoundWords.map(item=>item.word).join(' · ')}</small></a></div>
    </details>
    <section id="course-cinema" className="ladder-cinema-group" aria-labelledby="cinema-group-title">
      <header className="ladder-cinema-group-header">
        <span className="ladder-cinema-group-icon"><Clapperboard size={25} aria-hidden="true"/></span>
        <div><small>{movieNumber} · MOVIE ENGLISH</small><h3 id="cinema-group-title">영화 영어</h3><p>영화의 상황에서 표현 10개를 이어 배우고, 문장을 키워 실제 대화처럼 3번 따라 말해 보세요.</p></div>
        <span className="ladder-cinema-group-total">{publicMovieSections.length}개 테마 · {publicMovieSections.reduce((n,s)=>n+s.lessons.length,0)}개 카드</span>
      </header>
      <div className="ladder-cinema-themes">
    {publicMovieSections.map((movie,i)=><details key={movie.id} id={'movie-'+movie.id} className="ladder-category cinema-category" data-topic={movie.id}>
      <summary><span className="ladder-number"><Clapperboard size={21} aria-hidden="true"/><b>{movieNumber+'-'+String(i+1)}</b></span><span><strong>{movie.title}</strong><small>{movie.desc.replace(/^영화 영어 · /,'')+' · 10개 핵심 표현'}</small><span className="ladder-card-example"><b>{movie.lessons[2].word}</b><em>{movie.lessons[2].meaning}</em></span></span><span className="ladder-count">{movie.lessons.length}</span></summary>
      <div className="ladder-category-body">
        {movie.theme&&<div className="movie-course-intro"><p>{movie.theme}</p><p><small>{movie.age}</small> · <a href={movie.source} target="_blank" rel="noreferrer">Netflix 작품 정보 ↗</a></p><a className="ladder-start movie-start" href={'/ladder/'+movie.id+'/'+movie.lessons[0].id}>첫 표현부터 이야기 시작 ↗</a></div>}
        <p className="ladder-cinema-note">학습을 위해 자체 제작한 예문입니다. 실제 영화 대본과 음성을 사용하지 않습니다. 이미 익힌 표현도 다른 테마에서 반복해 보세요.</p>
        <ul className="ladder-word-grid">{movie.lessons.map(lesson=><li key={lesson.id}><a href={'/ladder/'+movie.id+'/'+lesson.id}><strong>{lesson.word}</strong><small>{lesson.meaning}</small>{movie.theme&&<small>{lesson.tip}</small>}</a></li>)}</ul>

      </div>
    </details>)}
      </div>
      <a className="ladder-personal-cinema" href="/cinema.html">나만의 영화 영어 <span>개인 학습 파일 열기 ›</span></a>
    </section>
    </div>
  </section>
}
