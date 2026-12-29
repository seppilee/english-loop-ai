import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {title:'English Loop | English Ladder · 영어 반복 학습',description:'단어에서 문장까지, 듣고 따라 말하고 반복하는 English Ladder. 주제별 영어 표현과 문장 사다리.',robots:{index:false,follow:false}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ko"><body>{children}</body></html>}
