// Prints every lesson's audio clips as JSON for audio.py. Name words to print only those.
import { clips, lessons } from './lessons.mjs';

// Lesson 01 has its own hand-written page, public/vocabulary/protest.html.
const protest = {
  'noun-word': 'protest@n.', 'noun-example': 'They held a protest@n.',
  'verb-word': 'protest@v.', 'verb-example': 'They will protest@v tomorrow.',
  'read-1': 'a protest@n. a peaceful protest@n.',
  'read-2': 'to protest@v. to protest@v against it.',
  'read-3': 'They protested against the rule.',
  'read-4': 'Students staged a peaceful protest@n.',
  'read-5': 'The people who protest@v today organized the last protest@n.',
  'step-1': 'Students protested.',
  'step-2': 'Students protested against the new phone rule.',
  'step-3': 'Hundreds of students staged a peaceful protest@n against the new phone rule.',
  'step-4': 'Hundreds of students who felt ignored staged a peaceful protest@n against the new phone rule, demanding that their voices be heard.',
  'step-5': 'Although the principal insisted that the new phone rule would improve grades, the decision met with a storm of protest@n from students, hundreds of whom walked out of class in protest@n.',
  'step-6': 'What began as a peaceful protest@n against a single phone rule has grown into a nationwide protest@n movement, forcing policymakers to reconsider how much say students should have in the decisions that affect them.',
};
const all = { protest, ...Object.fromEntries(lessons.map(l => [l.word, clips(l)])) };
const only = process.argv.slice(2);
console.log(JSON.stringify(Object.fromEntries(Object.entries(all).filter(([word]) => !only.length || only.includes(word)))));
