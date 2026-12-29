// Grading and audio for the vocabulary lessons. Answers stay on the page and are not stored.
{
const $ = id => document.getElementById(id);
const questions = [...document.querySelectorAll('#pick fieldset')];
$('pick').addEventListener('change', () => {
  let done = 0, ok = 0;
  for (const q of questions) {
    const checked = q.querySelector(':checked');
    if (!checked) continue;
    const right = checked.value === q.dataset.answer, feedback = q.querySelector('.fb');
    done++; ok += right;
    feedback.className = 'fb ' + (right ? 'y' : 'n');
    feedback.textContent = right ? '맞았습니다. ' + q.dataset.why : '다시 골라 보세요.';
  }
  $('score').textContent = `${done}문제를 풀어 ${ok}개 맞혔습니다.`;
});

// Pre-recorded MP3 playback only. No browser/device speech synthesis.
const player = $('lesson-audio'), status = $('audio-status');
let active = null, repeatTimer = null, pass = 0;
const controls=document.createElement('div');
controls.className='repeat-tools';
controls.innerHTML='<label>반복 횟수 <select aria-label="반복 횟수"><option value="1">1회</option><option value="3" selected>3회</option><option value="5">5회</option></select></label> <label>재생 속도 <select aria-label="재생 속도"><option value="0.8">0.8배</option><option value="1" selected>1배</option><option value="1.2">1.2배</option></select></label> <button type="button">정지</button>';
status.before(controls);
const [repeats,speed]=controls.querySelectorAll('select');
function reset() {
  clearTimeout(repeatTimer); repeatTimer=null;
  if (!active) return;
  active.textContent = active.dataset.label;
  active.setAttribute('aria-pressed', 'false');
  active = null;
}
function stop(){player.pause();reset();status.textContent='';}
function fail(){stop();status.textContent='음성을 재생하지 못했습니다. 다시 눌러 주세요.';}
function playClip(button){
  if(active!==button)return;
  player.currentTime=0;player.playbackRate=Number(speed.value);
  status.textContent='반복 '+pass+'/'+repeats.value+' · 듣고 따라 말해 보세요.';
  player.play().catch(()=>{if(active===button)fail();});
}
controls.querySelector('button').onclick=stop;
repeats.onchange=stop;speed.onchange=stop;
for(const button of document.querySelectorAll('[data-audio]')){
  button.dataset.label=button.textContent;button.setAttribute('aria-pressed','false');
  button.addEventListener('click',()=>{
    const stopping=active===button;stop();if(stopping)return;
    active=button;pass=1;button.textContent='정지';button.setAttribute('aria-pressed','true');
    player.src='/audio/vocabulary/v1/'+document.body.dataset.word+'/'+button.dataset.audio+'.mp3';
    playClip(button);
  });
}
player.addEventListener('ended',()=>{
  if(!active)return;
  if(pass>=Number(repeats.value)){reset();status.textContent='듣기 완료';return;}
  const button=active;pass++;repeatTimer=setTimeout(()=>playClip(button),1800);
});
player.addEventListener('error',()=>{if(active)fail();});
window.addEventListener('pagehide',stop);
}
