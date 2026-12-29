// Restore pre-rendered, original US-English lesson speech from the versioned MP3 packs.
// No API or speech synthesis is needed. This runs before tests/build and local development.
import { readdirSync, readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { createHash } from 'node:crypto';
const packs=resolve('assets/ladder-detail-audio');
const root=resolve('public/audio/ladder/v1');
const seen=new Set();
for(const file of readdirSync(packs).filter(f=>f.endsWith('.json')).sort()){
  const rows=JSON.parse(readFileSync(resolve(packs,file),'utf8'));
  for(const r of rows){
    if(!/^[a-z]+$/.test(r.id)||!['example','correct'].includes(r.clip))throw Error('Invalid clip path');
    const key=r.id+'/'+r.clip;if(seen.has(key))throw Error('Duplicate clip '+key);seen.add(key);
    const bytes=Buffer.from(r.base64,'base64'), hash=createHash('sha256').update(bytes).digest('hex');
    if(bytes.length<1000||hash!==r.sha256||(bytes.subarray(0,3).toString()!=='ID3'&&bytes[0]!==0xff))throw Error('Invalid MP3 '+key);
    const dst=resolve(root,r.id,r.clip+'.mp3');
    if(existsSync(dst)&&readFileSync(dst).equals(bytes))continue;
    mkdirSync(dirname(dst),{recursive:true});writeFileSync(dst,bytes);
  }
}
if(seen.size!==100)throw Error('Incomplete lesson audio pack: '+seen.size);
console.log('Verified/restored '+seen.size+' detailed vocabulary MP3 clips.');
