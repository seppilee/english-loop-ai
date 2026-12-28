import type { Metadata } from 'next';
import EscapeStory from './escape-story';

export const metadata: Metadata = {
  title: '한밤의 학교 탈출 | English Loop AI',
  description: '쪽지의 수수께끼를 영어로 풀며 학교를 탈출하는 이야기 레슨. 표현 15개와 문장 만들기.',
  robots: { index: false, follow: false },
};

export default function Page() {
  return <>
    <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Jua&family=Noto+Sans+KR:wght@400;500;700;900&display=swap"/>
    <EscapeStory/>
  </>;
}
