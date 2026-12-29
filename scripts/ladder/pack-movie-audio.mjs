/** Pack rendered movie MP3s into versioned text assets, without generating audio at build time. */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { newMovieSections } from '../../lib/movie-learning.ts';
const out=resolve('assets/movie-learning-audio');
const root=resolve('public/audio/ladder/v1');
const ids=newMovieSections.flatMap(f=>f.lessons.map(l=>l.id));
mkdirSync(out,{recursive:true});
for(const id of ids) {
  const clips=['word','1','2','3','4','example'];
  if(!clips.every(c=>existsSync(resolve(root,id,c+'.mp3'))))continue;
  for(let i=0;i<2;i++){
    const rows=clips.slice(i*3,i*3+3).map(clip=>{
      const bytes=readFileSync(resolve(root,id,clip+'.mp3'));
      return {id,clip,sha256:createHash('sha256').update(bytes).digest('hex'),base64:bytes.toString('base64')};
    });
    const file=resolve(out,id+'-'+(i+1)+'.json');
    writeFileSync(file,JSON.stringify(rows));
  }
}
