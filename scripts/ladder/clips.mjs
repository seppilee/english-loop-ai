import { movieDetails } from '../../lib/movie-learning.ts';
import { ladderDetails } from '../../lib/ladder-detail.ts';
import { allLadderLessons } from '../../lib/ladder-data.ts';
console.log(JSON.stringify(allLadderLessons.flatMap(lesson=>[
  {id:lesson.id,clip:'word',text:lesson.word},
  ...lesson.steps.map((step,index)=>({id:lesson.id,clip:String(index+1),text:step.english})),
  ...(ladderDetails[lesson.id]?[{id:lesson.id,clip:'example',text:ladderDetails[lesson.id].example},{id:lesson.id,clip:'correct',text:ladderDetails[lesson.id].correction}]:[]),
  ...(movieDetails[lesson.id]?[{id:lesson.id,clip:'example',text:movieDetails[lesson.id].example}]:[])
])));
