import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {title:'English Loop AI | 하루 한 단어, 세 문장',description:'영작하고, 교정받고, 세 문장 암기하기. 학생을 위한 영어 학습 루틴.',robots:{index:false,follow:false}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ko"><body>{children}</body></html>}
