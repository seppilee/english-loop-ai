import {notFound} from 'next/navigation';
import {allLadderLessons,ladderSections,movieSections} from '@/lib/ladder-data';
import {ladderDetails} from '@/lib/ladder-detail';
import {movieDetails} from '@/lib/movie-learning';
import {LadderPractice} from './practice';
export function generateStaticParams(){return allLadderLessons.map(lesson=>({id:lesson.id}))}
export async function generateMetadata({params}:{params:Promise<{id:string}>}){
  const {id}=await params;const lesson=allLadderLessons.find(item=>item.id===id);
  return {title:lesson?`${lesson.word} · English Ladder | English Loop`:'English Ladder',description:lesson?`${lesson.meaning} · 듣기, 따라 말하기, 문장 확장, 복습`:undefined}
}
export default async function Page({params}:{params:Promise<{id:string}>}){
  const {id}=await params;const lesson=allLadderLessons.find(item=>item.id===id);
  if(!lesson)notFound();
  const section=[...ladderSections,...movieSections].find(s=>s.lessons.some(l=>l.id===id))!;
  const index=section.lessons.findIndex(l=>l.id===id);
  return <LadderPractice key={lesson.id} lesson={lesson} detail={ladderDetails[lesson.id]} movie={movieDetails[lesson.id]} sequence={movieDetails[lesson.id]?section.lessons.map(l=>({id:l.id,word:l.word})):undefined} section={section.title} previous={section.lessons[index-1]?.id} next={section.lessons[index+1]?.id}/>;
}
