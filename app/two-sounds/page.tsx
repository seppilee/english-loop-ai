import Link from 'next/link';
import { AudioLines } from 'lucide-react';
import type { Metadata } from 'next';
import { twoSoundClips, twoSoundWords } from '@/lib/two-sounds';
import { TwoSoundCards } from './cards';

export const metadata: Metadata = {
  title: '한 단어 두 소리 | English Loop',
  description: '철자는 같은데 소리와 뜻이 달라지는 영단어를 듣고 구별해요.',
  robots: { index: false, follow: false },
};

export default function TwoSounds() {
  return (
    <main className="ladder-practice ladder-story surprise-words two-sounds">
      <Link className="ladder-back" href="/">← English Ladder 전체</Link>
      <header className="ladder-hero ladder-story-hero">
        <div className="ladder-story-title">
          <span><AudioLines size={15} aria-hidden="true"/> ENGLISH LOOP · TWO SOUNDS</span>
          <h1>한 단어 두 소리</h1>
          <p><strong>철자는 똑같은데, 읽는 법이 두 가지라면?</strong></p>
          <p>소리가 바뀌면 뜻도 바뀌어요. 두 소리를 듣고 문장 속에서 구별해 보세요.</p>
          <p><strong>{twoSoundWords.length}개 단어 · 미국식 음성 {twoSoundWords.length * twoSoundClips.length}개</strong></p>
          <a className="ladder-button primary" href="#two-sound-list">첫 단어 {twoSoundWords[0].word} 시작 ↘</a>
        </div>
        <div className="surprise-demo" aria-label="tear의 두 가지 소리">
          <div><small>A 소리 · 눈물</small><strong lang="en">tear /tɪr/</strong></div>
          <div><small>B 소리 · 찢다</small><strong lang="en">tear /ter/</strong></div>
          <div><small>한 문장에 두 소리</small><strong lang="en">Don&apos;t shed a tear if you tear your jeans.</strong></div>
        </div>
      </header>
      <div className="ladder-flow ladder-home-flow"><span>① 두 소리 듣기</span><span>② 한 문장으로 따라 말하기</span><span>③ 소리 퀴즈 풀기</span></div>
      <section id="two-sound-list" className="surprise-group" aria-label="한 단어 두 소리 목록"><TwoSoundCards/></section>
      <footer className="ladder-detail-card">
        <p>예문은 자체 작성했고, 음성은 미리 만든 미국식 영어입니다. 퀴즈 결과는 저장되지 않습니다.</p>
        <Link className="ladder-button" href="/">학습 홈 돌아가기</Link>
      </footer>
    </main>
  );
}
