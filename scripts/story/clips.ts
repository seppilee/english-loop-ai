// Prints the story's audio clips as JSON for scripts/vocabulary/audio.py:
//   node --import tsx scripts/story/clips.ts | python scripts/vocabulary/audio.py MODEL_DIR --out public/audio/story/v1
import { clips } from '../../lib/escape-story';

// Past-tense "read" is spelled "red" for the phonemizer, which otherwise says "reed".
const spoken = Object.fromEntries(Object.entries(clips()).map(([id, text]) => [id, text.replace('and read the', 'and red the')]));
console.log(JSON.stringify({ escape: spoken }));
