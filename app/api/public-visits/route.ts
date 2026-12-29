import postgres from 'postgres';
import {NextRequest, NextResponse} from 'next/server';
import {allowRequest} from '@/lib/rate-limit';

const cookieName='english_loop_visit_day';
let database: ReturnType<typeof postgres>|undefined;
let prepared: Promise<unknown>|undefined;
const dayFormatter=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'});
function todayKst(){const p=Object.fromEntries(dayFormatter.formatToParts(new Date()).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}`;}
function response(data:object,status=200){return NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}})}
async function db(){
  if(!process.env.DATABASE_URL || (process.env.VERCEL_ENV && process.env.VERCEL_ENV!=='production'))return null;
  const sql=database??=postgres(process.env.DATABASE_URL,{prepare:false,max:2,connect_timeout:8,idle_timeout:20});
  // Create only a separate aggregate table; no student records or individual identifiers.
  prepared??=sql`CREATE TABLE IF NOT EXISTS english_loop.public_home_visits (
      day date PRIMARY KEY, visits bigint NOT NULL DEFAULT 0 CHECK (visits >= 0)
    )`.then(()=>undefined).catch(e=>{prepared=undefined;throw e});
  await prepared;
  return sql;
}
async function totals(sql:ReturnType<typeof postgres>,day:string){
  const [row]=await sql`SELECT COALESCE(SUM(visits) FILTER(WHERE day=${day}::date),0) AS today,
    COALESCE(SUM(visits),0) AS total, MIN(day)::text AS since FROM english_loop.public_home_visits`;
  return {available:true,today:Number(row.today),total:Number(row.total),since:row.since??null,day};
}
export async function GET(){
  try{const sql=await db();if(!sql)return response({available:false});return response(await totals(sql,todayKst()))}
  catch{return response({available:false},503)}
}
export async function POST(request:NextRequest){
  // Browser-only same-origin requests; no individual IP or user-agent stored.
  const origin=request.headers.get('origin');
  const host=request.headers.get('host');
  let valid=false;
  try{valid=!!origin&&(origin===request.nextUrl.origin||new URL(origin).host===host)}catch{}
  if(!valid||request.headers.get('sec-fetch-site')==='cross-site')return response({available:false},403);
  if(!allowRequest('public-home-visit',Date.now(),300,20000))return response({available:false},429);
  try {
    const sql=await db();if(!sql)return response({available:false});
    const day=todayKst();
    if(request.cookies.get(cookieName)?.value!==day){
      await sql`INSERT INTO english_loop.public_home_visits(day,visits) VALUES(${day}::date,1)
        ON CONFLICT(day) DO UPDATE SET visits=english_loop.public_home_visits.visits+1`;
    }
    const res=response(await totals(sql,day));
    res.cookies.set(cookieName,day,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',maxAge:2*24*60*60,path:'/'});
    return res;
  }catch{return response({available:false},503)}
}
