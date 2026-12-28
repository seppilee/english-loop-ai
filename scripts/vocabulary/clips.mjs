// Prints every lesson's audio clips as JSON for audio.py.
import { clips, lessons } from './lessons.mjs';
console.log(JSON.stringify(Object.fromEntries(lessons.map(l => [l.word, clips(l)]))));
