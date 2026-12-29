import { vocabularyLessons } from '@/lib/vocabulary-lessons';
import { ladderSections, cinemaSection } from '@/lib/ladder-data';

export function LadderHome(){
  return <section className="ladder-home" aria-labelledby="ladder-title">
    <div className="ladder-hero">
      <span>ENGLISH LOOP · ENGLISH LADDER</span>
      <h1 id="ladder-title">영어 반복 학습,<br/>단어에서 문장까지.</h1>
      <p>한 단어를 한 단계씩 키우고, 듣고 따라 말하며 영어를 내 것으로 만드세요.</p>
      <div className="ladder-stats"><b>61개 단어</b><b>10개 영화 영어 표현</b><b>7개 테마</b></div>
      <div className="ladder-flow"><span>01 듣기</span><span>02 따라 말하기</span><span>03 문장 확장</span><span>04 복습</span></div>
      <a className="ladder-start" href="/vocabulary/protest">첫 번째 레슨 protest 시작 →</a> <a className="ladder-skip" href="#writing-mission">영작 미션 바로가기 ↓</a>
    </div>
    <div className="ladder-section-heading"><h2>주제별 English Ladder</h2><small>로그인 없이 바로 학습</small></div>
    <details className="ladder-category">
      <summary><span className="ladder-number">01</span><span><strong>명사와 동사 · 강세가 바뀌는 단어</strong><small>11개 단어 · 기존 미국식 발음 MP3</small></span><span className="ladder-count">11</span></summary>
      <div className="ladder-category-body">
        <a className="vocabulary-entry" href="/vocabulary/protest"><span>강세 레슨 01</span><strong>protest</strong><small>항의·시위 / 항의하다 · 6단계 문장 사다리</small></a>
        <nav className="vocabulary-list" aria-label="명사와 동사로 배우는 단어"><ul>{vocabularyLessons.map(lesson=><li key={lesson.word}><a href={`/vocabulary/${lesson.word}`}><span>{lesson.no}</span><strong>{lesson.word}</strong><small>{lesson.meaning}</small></a></li>)}</ul></nav>
      </div>
    </details>
    {ladderSections.map((section,i)=><details key={section.id} className="ladder-category">
      <summary><span className="ladder-number">{String(i+2).padStart(2,'0')}</span><span><strong>{section.title}</strong><small>{section.desc}</small></span><span className="ladder-count">{section.lessons.length}</span></summary>
      <div className="ladder-category-body"><ul className="ladder-word-grid">{section.lessons.map(lesson=><li key={lesson.id}><a href={`/ladder/${lesson.id}`}><strong>{lesson.word}</strong><small>{lesson.meaning}</small></a></li>)}</ul></div>
    </details>)}
    <details className="ladder-category cinema-category">
      <summary><span className="ladder-number">07</span><span><strong>{cinemaSection.title}</strong><small>짧은 대화 표현을 듣고 3번 따라 말하기</small></span><span className="ladder-count">10</span></summary>
      <div className="ladder-category-body">
        <p className="ladder-cinema-note">실제 영화 대사를 복제하지 않고 영화 같은 대화 상황을 연습하는 자체 제작 콘텐츠예요.</p>
        <ul className="ladder-word-grid">{cinemaSection.lessons.map(lesson=><li key={lesson.id}><a href={`/ladder/${lesson.id}`}><strong>{lesson.word}</strong><small>{lesson.meaning}</small></a></li>)}</ul>
        <a className="cinema-entry" href="/cinema.html"><span><strong>나만의 영화 영어</strong><small style={{display:'block'}}>기존 개인 학습 파일 열기 · 듣기와 말하기</small></span><span aria-hidden="true">›</span></a>
      </div>
    </details>
  </section>
}
