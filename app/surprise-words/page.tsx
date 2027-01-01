import Link from 'next/link';
import words from '@/lib/surprise-words.json';
import { ArrowUpRight, BookOpen, Sparkles } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '반전 영단어 | English Loop',
  description: '익숙한 생활 영단어 100개, 뜻 하나 더 발견하기.',
  robots: { index: false, follow: false },
};
const groups = [...new Set(words.map(item => item.category))];
export default function SurpriseWords() {
  return (
    <main className="ladder-practice ladder-story surprise-words">
      <Link className="ladder-back" href="/">← English Ladder 전체</Link>
      <header className="ladder-hero ladder-story-hero">
        <div className="ladder-story-title">
          <span><Sparkles size={15} aria-hidden="true"/> ENGLISH LOOP · WORD DISCOVERY</span>
          <h1>반전 영단어</h1>
          <p><strong>아는 단어, 뜻이 하나 더 있다면?</strong></p>
          <p>익숙한 단어의 두 가지 뜻을 비교하고 반전 뜻을 맞혀 보세요.</p>
          <p><strong>{words.length}개 단어 · {2 * words.length}개 예문 · {groups.length}개 생활 주제</strong></p>
          <a className="ladder-button primary" href="#group-0">첫 번째 주제 시작 ↘</a>
        </div>
        <div className="surprise-demo" aria-label="iron의 두 가지 뜻">
          <div><small>01 · 아는 뜻</small><strong lang="en">iron</strong><p>철</p></div>
          <div><small>02 · 반전 뜻</small><strong lang="en">iron</strong><p>다림질하다</p></div>
          <div><small>03 · 문장으로 기억하기</small><strong lang="en">I iron my shirt.</strong><p>나는 셔츠를 다림질해요.</p></div>
        </div>
      </header>
      <nav className="ladder-course-quick" aria-label="생활 주제">
        <div className="ladder-course-quick-intro"><strong>생활 속 반전 단어 찾기</strong><span>원하는 주제를 골라 시작하세요.</span></div>
        <div className="ladder-course-quick-grid">{groups.map((group,i)=><a key={group} href={'#group-'+i}><BookOpen size={18} aria-hidden="true"/><span>{group}<small>{words.filter(x=>x.category===group).length}개</small></span><ArrowUpRight size={14} aria-hidden="true"/></a>)}</div>
      </nav>
      <div className="ladder-flow ladder-home-flow"><span>① 익숙한 뜻 읽기</span><span>② 반전 뜻 맞히기</span><span>③ 두 문장 소리 내기</span></div>
      {groups.map((group,i)=><section key={group} id={'group-'+i} className="surprise-group" aria-labelledby={'group-heading-'+i}>
        <div className="ladder-section-heading"><div><small className="ladder-section-kicker">WORD DISCOVERY · {String(i+1).padStart(2,'0')}</small><h2 id={'group-heading-'+i}>{group}</h2></div><small>{words.filter(x=>x.category===group).length}개 단어</small></div>
        <div className="surprise-grid">
        {words.filter(x=>x.category===group).map(item=><article key={item.word} className="ladder-detail-card surprise-card">
          <span className="ladder-detail-kicker">ONE WORD · TWO MEANINGS</span>
          <h3 lang="en">{item.word}</h3>
          <div className="surprise-known">
            <small>01 · 아는 뜻</small>
            <strong>{item.meanings[0].meaning}</strong>
            <p lang="en">{item.meanings[0].english}</p>
            <p>{item.meanings[0].korean}</p>
          </div>
          <div className="surprise-quiz">
            <small>02 · 반전 퀴즈</small>
            <p lang="en">{item.meanings[1].english}</p>
            <details className="ladder-exercise">
              <summary>정답 확인</summary>
              <p><strong>{item.meanings[1].meaning}</strong></p>
              <p>{item.meanings[1].korean}</p>
            </details>
          </div>
          <a className="ladder-dictionary" href={item.reference} target="_blank" rel="noreferrer">Cambridge 사전에서 발음·뜻 확인 ↗</a>
        </article>)}
        </div>
      </section>)}
      <footer className="ladder-detail-card">
        <p>예문은 자체 작성했습니다. 사전 링크에서 발음과 다른 뜻도 확인해 보세요. 영상 및 유료 AI 호출은 사용하지 않습니다.</p>
        <Link className="ladder-button" href="/">학습 홈 돌아가기</Link>
      </footer>
    </main>
  );
}
