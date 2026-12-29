import {notFound} from 'next/navigation';
import {publicMovieSections} from '@/lib/ladder-data';
import {movieDetails} from '@/lib/movie-learning';
import {LadderPractice} from '../practice';
export function generateStaticParams(){return publicMovieSections.flatMap(s=>s.lessons.map(l=>({id:s.id,lessonId:l.id})))}
export async function generateMetadata({params}:{params:Promise<{id:string;lessonId:string}>}){
  const {id,lessonId}=await params;const section=publicMovieSections.find(s=>s.id===id);const lesson=section?.lessons.find(l=>l.id===lessonId);
  return {title:lesson? `${lesson.word} · ${section!.title} | English Loop`:'English Ladder'};
}
export default async function Page({params}:{params:Promise<{id:string;lessonId:string}>}){
  const {id,lessonId}=await params;const section=publicMovieSections.find(s=>s.id===id);if(!section)notFound();
  const index=section.lessons.findIndex(l=>l.id===lessonId);if(index<0)notFound();
  return <LadderPractice key={lessonId} lesson={section.lessons[index]} movie={movieDetails[lessonId]} sequence={section.lessons.map(l=>({id:l.id,word:l.word}))} section={section.title} basePath={'/ladder/'+id+'/'} previous={section.lessons[index-1]?.id} next={section.lessons[index+1]?.id}/>;
}
