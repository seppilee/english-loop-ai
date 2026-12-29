import { allLadderLessons } from '../../lib/ladder-data.ts';
console.log(JSON.stringify(allLadderLessons.flatMap(lesson=>[
  {id:lesson.id,clip:'word',text:lesson.word},
  ...lesson.steps.map((step,index)=>({id:lesson.id,clip:String(index+1),text:step.english}))
])));
