/** Restore pre-rendered US speech. Strict manifest and checksum validation; no API calls. */
import { readdirSync, readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { expandedWordGroups } from '../../lib/word-expansion.ts';
const packs=resolve('assets/word-expansion-audio');
const root=resolve('public/audio/ladder/v1');
const expected=new Set(expandedWordGroups.flatMap(g=>g.lessons.flatMap(l=>['word',...l.steps.map((_,i)=>String(i+1)),'example','correct'].map(c=>l.id+'/'+c))));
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
if(seen.size!==expected.size)throw Error('Incomplete expansion audio: '+seen.size+'/'+expected.size);
console.log('Verified/restored '+seen.size+' vocabulary expansion MP3 clips.');
