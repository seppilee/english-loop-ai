import {ladderSections,publicMovieSections} from './ladder-data';

export const practiceKeyPrefix='english-ladder-practice-v1:';
export const practiceKey=(id:string)=>practiceKeyPrefix+id;
type StorageReader=Pick<Storage,'getItem'>;

export function parsePracticeChecks(raw:string|null,stepCount:number):number[]{
  try{
    const value=JSON.parse(raw??'[]');
    if(!Array.isArray(value))return [];
    return [...new Set<number>(value.filter((n:unknown):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<stepCount))].sort((a,b)=>a-b);
  }catch{return []}
}

// Shared expressions count once. The public catalogue, not hidden legacy URLs,
// determines the denominator; stress pages and writing missions are separate.
const targets=new Map<string,{id:string;word:string;steps:number;href:string}>();
for(const section of [...ladderSections,...publicMovieSections]){
  for(const lesson of section.lessons){
    if(!targets.has(lesson.id))targets.set(lesson.id,{
      id:lesson.id,word:lesson.word,steps:lesson.steps.length,
      href:ladderSections.includes(section)?'/ladder/'+lesson.id:'/ladder/'+section.id+'/'+lesson.id,
    });
  }
}
export function summarizePractice(storage:StorageReader){
  const lessons=[...targets.values()].map(target=>({...target,checked:parsePracticeChecks(storage.getItem(practiceKey(target.id)),target.steps).length}));
  return {
    total:lessons.length,
    complete:lessons.filter(l=>l.checked===l.steps).length,
    checked:lessons.reduce((n,l)=>n+l.checked,0),
    totalSteps:lessons.reduce((n,l)=>n+l.steps,0),
    partial:lessons.filter(l=>l.checked>0&&l.checked<l.steps),
    next:lessons.find(l=>l.checked===0),
    review:lessons.find(l=>l.checked===l.steps),
  };
}
