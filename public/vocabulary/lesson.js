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
let active = null;
function reset() {
  if (!active) return;
  active.textContent = active.dataset.label;
  active.setAttribute('aria-pressed', 'false');
  active = null;
}
function fail() { reset(); status.textContent = '음성을 재생하지 못했습니다. 다시 눌러 주세요.'; }
for (const button of document.querySelectorAll('[data-audio]')) {
  button.dataset.label = button.textContent;
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    const stopping = active === button;
    player.pause(); reset(); status.textContent = '';
    if (stopping) return;
    active = button;
    button.textContent = '정지';
    button.setAttribute('aria-pressed', 'true');
    player.src = `/audio/vocabulary/v1/${document.body.dataset.word}/${button.dataset.audio}.mp3`;
    player.play().catch(() => { if (active === button) fail(); });
  });
}
player.addEventListener('ended', reset);
player.addEventListener('error', () => { if (active) fail(); });
}
