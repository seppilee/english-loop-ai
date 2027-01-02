// Editorial vocabulary extension, all examples are original and paired with Korean.
import type {LadderLesson,LadderSection} from './ladder-data';
import type {Detail} from './ladder-detail';
import data from './word-expansion.json';
type ExpandedLesson=LadderLesson & {detail:Detail};
type ExpandedGroup=Omit<LadderSection,'lessons'> & {lessons:ExpandedLesson[]};
const partsOfSpeech:Record<string,string>={evidence:'명사',accurate:'형용사',relevant:'형용사',pollution:'명사',resource:'명사',sustainable:'형용사',habitat:'명사',climate:'명사',equality:'명사'};
export const expandedWordGroups:ExpandedGroup[]=data.map(group=>({...group,lessons:group.lessons.map(lesson=>({...lesson,detail:{...lesson.detail,pos:partsOfSpeech[lesson.id]??'동사'}}))}));
