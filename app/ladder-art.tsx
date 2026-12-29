import {art} from '@/scripts/vocabulary/art.mjs';

// Reuse the original in-repository, hand-drawn SVG geometry, without any third-party images.
export function LadderArt({word,cinema=false}:{word:string;cinema?:boolean}){
  const label=(cinema?'movie':word).replace(/[^a-zA-Z0-9 -]/g,'').slice(0,18)||'English';
  const size=Math.min(label.length>7?80:92,Math.floor(480/Math.max(label.length,1)));
  const markup=art(label).replace(/font-size="(?:80|92)" fill="#c2004d"/,'font-size="'+size+'" fill="#c2004d"');
  return <svg className="ladder-illustration" viewBox="0 -70 1200 710" role="img" aria-label={cinema?'영화 영어 문장 사다리 그림':'색색의 언덕을 올라가는 '+label+' 문장 사다리'} dangerouslySetInnerHTML={{__html:markup}}/>;
}
