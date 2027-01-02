/**
 * Package already rendered vocabulary MP3s for source control.
 * Generate locally with scripts/ladder/clips.mjs + audio.py, then run:
 * node --import tsx scripts/ladder/pack-word-expansion-audio.mjs
 * No synthesis/API calls during packing, tests, build or playback.
 */
import { expandedWordGroups } from '../../lib/word-expansion.ts';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
const out=resolve('assets/word-expansion-audio');
const root=resolve('public/audio/ladder/v1');
mkdirSync(out,{recursive:true});
for(const g of expandedWordGroups)for(const l of g.lessons){
  const clips=['word',...l.steps.map((_,i)=>String(i+1)),'example','correct'];
  const rows=clips.map(clip=>{
    const bytes=readFileSync(resolve(root,l.id,clip+'.mp3'));
    if(bytes.length<1000||(bytes.subarray(0,3).toString()!=='ID3'&&bytes[0]!==0xff))throw Error('Invalid MP3 '+l.id+'/'+clip);
    return {id:l.id,clip,sha256:createHash('sha256').update(bytes).digest('hex'),base64:bytes.toString('base64')};
  });
  writeFileSync(resolve(out,l.id+'.json'),JSON.stringify(rows));
}
