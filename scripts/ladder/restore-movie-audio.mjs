/** Verify and restore pre-rendered movie MP3 packs. No synthesis or API request at playback/build. */
import { readdirSync, readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { newMovieSections } from '../../lib/movie-learning.ts';
const packs=resolve('assets/movie-learning-audio');
const root=resolve('public/audio/ladder/v1');
const expected=new Set(newMovieSections.flatMap(f=>f.lessons.flatMap(l=>['word','1','2','3','4','example'].map(c=>l.id+'/'+c))));
const seen=new Set();
for(const file of readdirSync(packs).filter(f=>f.endsWith('.json')).sort()){
  const rows=JSON.parse(readFileSync(resolve(packs,file),'utf8'));
  for(const r of rows){
    const key=r.id+'/'+r.clip;
    if(!expected.has(key)||seen.has(key))throw Error('Invalid or duplicate clip '+key);
    seen.add(key);
    const bytes=Buffer.from(r.base64,'base64');
    if(bytes.length<1000||createHash('sha256').update(bytes).digest('hex')!==r.sha256||(bytes.subarray(0,3).toString()!=='ID3'&&bytes[0]!==0xff))throw Error('Invalid MP3 '+key);
    const dst=resolve(root,r.id,r.clip+'.mp3');
    if(existsSync(dst)&&readFileSync(dst).equals(bytes))continue;
    mkdirSync(dirname(dst),{recursive:true});writeFileSync(dst,bytes);
  }
}
if(seen.size!==expected.size)throw Error('Incomplete movie audio: '+seen.size+'/'+expected.size);
console.log('Verified/restored '+seen.size+' connected movie MP3 clips.');
