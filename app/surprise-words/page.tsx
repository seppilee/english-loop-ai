import Link from 'next/link';
import words from '@/lib/surprise-words.json';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '반전 영단어 | English Loop',
  description: '익숙한 생활 영단어 100개, 뜻 하나 더 발견하기.',
  robots: { index: false, follow: false },
};
const groups = [...new Set(words.map(item => item.category))];
export default function SurpriseWords() {
  return (
    <main style={{maxWidth: 960, margin: '0 auto', padding: '24px 16px 64px', color: '#183a35'}}>
      <Link href="/" style={{color:'#176f60',fontWeight:700}}>← English Loop 학습 홈</Link>
      <header style={{margin:'24px 0',borderRadius:24,padding:'28px 20px',background:'#e4f3eb'}}>
        <small style={{fontWeight:700,letterSpacing:1}}>ENGLISH LOOP · WORD DISCOVERY</small>
        <h1 style={{fontSize:'clamp(32px, 6vw, 52px)',lineHeight:1.15,margin:'12px 0'}}>반전 영단어</h1>
        <p style={{fontSize:18}}>아는 단어, 뜻이 하나 더 있다면?</p>
        <p>iron은 철이면서 다림질하다! 익숙한 단어로 두 가지 문장을 비교하고 반전 뜻을 맞혀 보세요.</p>
        <p style={{fontWeight:700}}>{words.length}개 단어 · {2 * words.length}개 예문 · {groups.length}개 생활 주제</p>
      </header>
      <nav aria-label="생활 주제" style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:24}}>
        {groups.map((group,i)=><a key={group} href={'#group-'+i} style={{padding:'8px 12px',border:'1px solid #b3cec5',borderRadius:18,color:'#19594e'}}>{group}</a>)}
      </nav>
      <p>① 익숙한 뜻 읽기 → ② 반전 문장 해석하기 → ③ 정답 열어 두 문장 소리 내서 읽기</p>
      {groups.map((group,i)=><section key={group} id={'group-'+i} style={{marginTop:32,scrollMarginTop:20}}>
        <h2 style={{marginBottom:12,fontSize:23}}>{String(i+1).padStart(2,'0')} · {group}</h2>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%, 280px),1fr))',gap:12,alignItems:'start'}}>
        {words.filter(x=>x.category===group).map(item=><article key={item.word} style={{border:'1px solid #d8e5de',borderRadius:16,padding:16,background:'#fff'}}>
          <h3 style={{fontSize:26,margin:'0 0 8px'}} lang="en">{item.word}</h3>
          <p style={{fontWeight:700,color:'#176f60'}}>아는 뜻: {item.meanings[0].meaning}</p>
          <p lang="en" style={{fontSize:17,margin:'8px 0 2px'}}>{item.meanings[0].english}</p>
          <p style={{margin:'0 0 14px',color:'#49645e'}}>{item.meanings[0].korean}</p>
          <div style={{background:'#f2f7f3',borderRadius:12,padding:12}}>
            <small style={{fontWeight:700}}>반전 퀴즈 · 여기서는 무슨 뜻일까요?</small>
            <p lang="en" style={{fontWeight:700,fontSize:17,margin:'8px 0'}}>{item.meanings[1].english}</p>
            <details>
              <summary style={{cursor:'pointer',color:'#176f60',fontWeight:700}}>정답 확인</summary>
              <p style={{fontWeight:700,margin:'10px 0 4px'}}>{item.meanings[1].meaning}</p>
              <p style={{margin:'0 0 8px'}}>{item.meanings[1].korean}</p>
            </details>
          </div>
          <a href={item.reference} target="_blank" rel="noreferrer" style={{display:'inline-block',fontSize:12,marginTop:8,color:'#45685d'}}>Cambridge 사전에서 발음·뜻 확인 ↗</a>
        </article>)}
        </div>
      </section>)}
      <footer style={{marginTop:36,paddingTop:18,borderTop:'1px solid #d8e5de'}}>
        <p>예문은 자체 작성했습니다. 사전 링크에서 발음과 다른 뜻도 확인해 보세요. 영상 및 유료 AI 호출은 사용하지 않습니다.</p>
        <Link href="/">학습 홈 돌아가기</Link>
      </footer>
    </main>
  );
}
