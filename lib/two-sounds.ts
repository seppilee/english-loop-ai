import data from './two-sounds.json';

// Sentences tag each target word with its sound (tear@a / tear@b) so the audio
// script can force the right pronunciation. Strip the tags before showing them.
export type TwoSoundWord = (typeof data)[number];
export const twoSoundWords: TwoSoundWord[] = data;
export const plain = (text: string) => text.replace(/@[ab]/g, '');
export const twoSoundClips = ['a', 'b', 'a-sentence', 'b-sentence', 'twist', 'quiz'] as const;
export type TwoSoundClip = (typeof twoSoundClips)[number];
