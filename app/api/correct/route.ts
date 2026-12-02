import { NextRequest, NextResponse } from 'next/server';
import {lessons} from '@/lib/lesson';
export const runtime='nodejs';
export async function POST(req:NextRequest){
 try {
   const body=await req.json() as {word?:unknown;sentence?:unknown};
   const word=typeof body.word==='string'?body.word:'';
   const sentence=typeof body.sentence==='string'?body.sentence.trim():'';
   if(sentence.length<5||sentence.length>650||!lessons.some(l=>l.word===word))return NextResponse.json({error:'단어와 5~650자 영어 문장을 확인해 주세요.'},{status:400});
   const key=process.env.OPENAI_API_KEY;
   if(!key)return NextResponse.json({error:'AI 교정 기능은 아직 설정 중입니다. 관리자에게 OPENAI_API_KEY 설정을 요청해 주세요.',code:'AI_NOT_CONFIGURED'},{status:503});
   const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),18000);
   try{
    const response=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json',Authorization:`Bearer ${key}`},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',temperature:0.3,response_format:{type:'json_object'},messages:[{role:'system',content:'You are a careful Korean high school English writing tutor. Return strict JSON only with keys corrected, natural, korean, explanation. Preserve intended meaning. explanation must be concise Korean. Do not fabricate student effort. Avoid unrelated content.'},{role:'user',content:JSON.stringify({targetWord:word,studentSentence:sentence})}]})});
    if(!response.ok)return NextResponse.json({error:'AI 교정 서비스 응답에 문제가 있습니다. 잠시 후 다시 시도해 주세요.'},{status:502});
    const json=await response.json();const parsed=JSON.parse(json.choices?.[0]?.message?.content||'{}');
    if(['corrected','natural','korean','explanation'].some(k=>typeof parsed[k]!=='string'))throw Error('invalid model content');
    return NextResponse.json({corrected:parsed.corrected,natural:parsed.natural,korean:parsed.korean,explanation:parsed.explanation});
   }finally{clearTimeout(timeout)}
 } catch{return NextResponse.json({error:'요청을 처리하지 못했습니다. 다시 시도해 주세요.'},{status:500})}
}
