import { LadderArt } from './ladder-art';
import { ladderDetails } from '@/lib/ladder-detail';
import { VisitCounter } from './visit-counter';
import { vocabularyLessons } from '@/lib/vocabulary-lessons';
import { ladderSections, publicMovieSections, allLadderLessons } from '@/lib/ladder-data';
import { ArrowUpRight, AudioLines, BookOpen, Clapperboard, Headphones, MessagesSquare, Repeat2, Sparkles, Target, TrendingUp } from 'lucide-react';

const topicIcons = [Headphones, MessagesSquare, BookOpen, TrendingUp, Target];

export function LadderHome(){
  return <section className="ladder-home" aria-labelledby="ladder-title">
    <div className="ladder-hero ladder-home-hero">
      <div className="ladder-hero-main">
        <span className="ladder-eyebrow"><Repeat2 size={15} aria-hidden="true"/> ENGLISH LOOP · 영어 반복 학습</span>
        <h1 id="ladder-title">English <em>Ladder.</em></h1>
        <h2>단어 하나, 문장 하나.<br/>매일 한 계단씩 올라가요.</h2>
        <p>듣고, 따라 말하고, 문장을 키우고, 다시 복습하세요. 영어가 자연스럽게 입에 붙을 때까지.</p>
        <a className="ladder-start" href="/vocabulary/protest">첫 번째 레슨 protest 시작 <ArrowUpRight size={18} aria-hidden="true"/></a>
        <a className="ladder-skip" href="#writing-mission">영작 미션 ↓</a>
      </div>
      <div className="ladder-hero-demo" aria-label="단어를 확장하는 문장 사다리 예시">
        <LadderArt word="protest"/>
        <div className="ladder-demo-label"><AudioLines size={20} aria-hidden="true"/> LISTEN · SPEAK · REPEAT</div>
        <div className="ladder-demo-step"><small>01 · WORD</small><strong>protest</strong></div>
        <div className="ladder-demo-step"><small>02 · PHRASE</small><strong>student protest</strong></div>
        <div className="ladder-demo-step"><small>03 · SENTENCE</small><strong>Students joined the protest.</strong></div>

      </div>
    </div>
    <div className="ladder-overview">
      <div><strong>61</strong><span>개 단어</span><small>기본부터 실무까지</small></div>
      <div><strong>{new Set(publicMovieSections.flatMap(s=>s.lessons.map(l=>l.id))).size}</strong><span>개 영화 영어 표현</span><small>{publicMovieSections.length}편 · {publicMovieSections.reduce((n,s)=>n+s.lessons.length,0)}개 카드</small></div>
      <div><strong>{(vocabularyLessons.length+1)*15+allLadderLessons.reduce((n,l)=>n+l.steps.length+1+(ladderDetails[l.id]?2:0),0)}</strong><span>개 MP3</span><small>미국식 영어 발음 · 기존 음원 포함</small></div>
    </div>
    <VisitCounter/>
    <div className="ladder-flow ladder-home-flow"><span><Headphones size={18}/> 듣기</span><span><MessagesSquare size={18}/> 따라 말하기</span><span><TrendingUp size={18}/> 문장 확장</span><span><Repeat2 size={18}/> 반복 복습</span></div>
    <div className="ladder-section-heading"><div><small className="ladder-section-kicker">CHOOSE YOUR LADDER</small><h2>주제별 English Ladder</h2></div><small>카드를 눌러 예시부터 시작해 보세요 · {ladderSections.length+publicMovieSections.length+1}개 테마</small></div>
    <div className="ladder-category-grid">
    <details className="ladder-category">
      <summary><span className="ladder-number"><AudioLines size={21} aria-hidden="true"/><b>01</b></span><span><strong>명사와 동사 · 강세가 바뀌는 단어</strong><small>11개 단어 · 명사와 동사의 발음 비교</small><span className="ladder-card-example"><b>PROtest → proTEST</b><em>Students joined the protest.</em></span></span><span className="ladder-count">11</span></summary>
      <div className="ladder-category-body">
        <a className="vocabulary-entry" href="/vocabulary/protest"><span>강세 레슨 01</span><strong>protest</strong><small>항의·시위 / 항의하다 · 6단계 문장 사다리</small></a>
        <nav className="vocabulary-list" aria-label="명사와 동사로 배우는 단어"><ul>{vocabularyLessons.map(lesson=><li key={lesson.word}><a href={`/vocabulary/${lesson.word}`}><span>{lesson.no}</span><strong>{lesson.word}</strong><small>{lesson.meaning}</small></a></li>)}</ul></nav>
      </div>
    </details>
    {ladderSections.map((section,i)=>{const Icon=topicIcons[i]??Sparkles;return <details key={section.id} className="ladder-category" data-topic={section.id}>
      <summary><span className="ladder-number"><Icon size={21} aria-hidden="true"/><b>{String(i+2).padStart(2,'0')}</b></span><span><strong>{section.title}</strong><small>{section.desc} · 발음·짝꿍 표현·실수 교정</small><span className="ladder-card-example"><b>{section.lessons[0].word} · {section.lessons[0].meaning}</b><em>{section.lessons[0].steps[0].english}</em></span></span><span className="ladder-count">{section.lessons.length}</span></summary>
      <div className="ladder-category-body"><ul className="ladder-word-grid">{section.lessons.map(lesson=><li key={lesson.id}><a href={`/ladder/${lesson.id}`}><strong>{lesson.word}</strong><small>{lesson.meaning}</small></a></li>)}</ul></div>
    </details>})}
    <section className="ladder-cinema-group" aria-labelledby="cinema-group-title">
      <header className="ladder-cinema-group-header">
        <span className="ladder-cinema-group-icon"><Clapperboard size={25} aria-hidden="true"/></span>
        <div><small>07 · MOVIE ENGLISH</small><h3 id="cinema-group-title">영화 영어</h3><p>영화마다 핵심 표현 10개를 듣고 3번 따라 말해 보세요.</p></div>
        <span className="ladder-cinema-group-total">{publicMovieSections.length}개 테마 · {publicMovieSections.reduce((n,s)=>n+s.lessons.length,0)}개 카드</span>
      </header>
      <div className="ladder-cinema-themes">
    {publicMovieSections.map((movie,i)=><details key={movie.id} className="ladder-category cinema-category" data-topic={movie.id}>
      <summary><span className="ladder-number"><Clapperboard size={21} aria-hidden="true"/><b>{'07-'+String(i+1)}</b></span><span><strong>{movie.title}</strong><small>{movie.desc.replace(/^영화 영어 · /,'')+' · 10개 핵심 표현'}</small><span className="ladder-card-example"><b>{movie.lessons[2].word}</b><em>{movie.lessons[2].meaning}</em></span></span><span className="ladder-count">{movie.lessons.length}</span></summary>
      <div className="ladder-category-body">
        <p className="ladder-cinema-note">학습을 위해 자체 제작한 예문입니다. 실제 영화 대본과 음성을 사용하지 않습니다. 이미 익힌 표현도 다른 테마에서 반복해 보세요.</p>
        <ul className="ladder-word-grid">{movie.lessons.map(lesson=><li key={lesson.id}><a href={'/ladder/'+movie.id+'/'+lesson.id}><strong>{lesson.word}</strong><small>{lesson.meaning}</small></a></li>)}</ul>

      </div>
    </details>)}
      </div>
      <a className="ladder-personal-cinema" href="/cinema.html">나만의 영화 영어 <span>개인 학습 파일 열기 ›</span></a>
    </section>
    </div>
  </section>
}
