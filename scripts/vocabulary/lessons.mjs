import project from './words/project.mjs';
import conduct from './words/conduct.mjs';
import contract from './words/contract.mjs';
import object from './words/object.mjs';
import present from './words/present.mjs';
import record from './words/record.mjs';
import produce from './words/produce.mjs';
import permit from './words/permit.mjs';
import conflict from './words/conflict.mjs';
import progress from './words/progress.mjs';

export const lessons = [project, conduct, contract, object, present, record, produce, permit, conflict, progress];

/** Source sentences tag noun/verb homographs (`record@n`, `record@v`) for the audio build. */
export const plain = text => text.replace(/@[nv]\b/g, '').replace(/\*/g, '');

/** Clip id → tagged English text, in page order. */
export function clips(lesson) {
  const { word } = lesson;
  return {
    'noun-word': `${word}@n.`, 'noun-example': lesson.beatExamples[0],
    'verb-word': `${word}@v.`, 'verb-example': lesson.beatExamples[1],
    ...Object.fromEntries(lesson.reads.map((r, i) => [`read-${i + 1}`, r[1]])),
    ...Object.fromEntries(lesson.steps.map((s, i) => [`step-${i + 1}`, s[0].replace(/\*/g, '')])),
  };
}
