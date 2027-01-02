import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { chromium } from 'playwright';

const port = 3816;
const base = `http://127.0.0.1:${port}`;
const day = new Date('2026-12-23T03:00:00Z');
const nextDay = new Date('2026-12-24T03:00:00Z');
const storeKey = 'english-loop-ai-demo-v1';
let server, browser;

before(async () => {
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)], { stdio: 'inherit', env: { ...process.env, GROQ_API_KEY: '', DATABASE_URL: '' } });
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw new Error('Test server exited');
    try { if ((await fetch(base)).ok) break; } catch {}
    if (i === 59) throw new Error('Test server did not start');
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  // Linux CI and Vercel use the locked, packaged browser; no external browser download.
  const packaged = !process.env.E2E_CHROMIUM_PATH && process.platform === 'linux'
    ? (await import('@sparticuz/chromium')).default : undefined;
  const executablePath = process.env.E2E_CHROMIUM_PATH || await packaged?.executablePath();
  browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  });
});

after(async () => {
  await browser?.close();
  server?.kill();
});

async function makePage() {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Seoul' });
  await context.route('**/api/device-sync', route => route.fulfill({ json: { available: false } }));
  const page = await context.newPage();
  await page.clock.setFixedTime(day);
  return { context, page };
}

test('비즈니스 고급: 과정 선택 → 교정 → 완료 → 미리보기 → 새로고침 → 다음 날', { timeout: 60000 }, async () => {
  const { context, page } = await makePage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  let corrections = 0;
  await page.route('**/api/correct', async route => {
    corrections++;
    const data = route.request().postDataJSON();
    assert.equal(data.course, 'business-advanced');
    assert.equal(data.day, 1);
    assert.match(data.sentence, /counteroffer/);
    await route.fulfill({ json: {
      corrected: { english: 'We made a counteroffer to the supplier.', korean: '공급업체에 역제안을 했습니다.' },
      explanation: '관사를 확인하세요.',
      examples: [
        { english: 'The counteroffer addressed our delivery timeline.', korean: '역제안은 배송 일정을 다뤘습니다.' },
        { english: 'Could you review our counteroffer by Friday?', korean: '금요일까지 역제안을 검토해 주시겠어요?' }
      ],
      review: [], exampleFormat: 'course-context'
    } });
  });
  try {
    await page.goto(base);
    await page.getByLabel('영작 과정 선택').selectOption('business-advanced');
    await page.getByRole('button', { name: '과정 열기', exact: true }).click();
    await page.locator('#course-draft').fill('We made a counteroffer to the supplier.');
    await page.getByRole('button', { name: 'AI 교정과 예문 받기' }).click();
    await page.route('**/api/tutor', async route => {
      const data = route.request().postDataJSON();
      assert.equal(data.corrected, 'We made a counteroffer to the supplier.');
      assert.equal(data.messages.length, 1);
      await route.fulfill({ json: { reply: '관사 a가 필요해요.' } });
    });
    await page.getByRole('button', { name: '왜 이렇게 고쳤어요?' }).click();
    await page.getByText('관사 a가 필요해요.').waitFor();
    await page.getByRole('button', { name: '읽고 학습 완료' }).click();
    await page.getByText('학습 완료 · 2026-12-23', { exact: true }).waitFor();
    await page.getByText('AI 복습 이어가기 · ChatGPT / Claude', { exact: true }).click();
    const prompt = await page.locator('#ai-followup-draft').inputValue();
    assert.match(prompt, /counteroffer/);
    assert.match(prompt, /완료 \(2026-12-23\)/);
    assert.match(prompt, /concession/);
    await page.locator('#ai-followup-draft').fill('개인정보 없는 복습 요청');
    assert.equal(await page.locator('#ai-followup-draft').inputValue(), '개인정보 없는 복습 요청');
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
    await page.getByRole('button', { name: 'AI 복습 요청 복사' }).click();
    await page.getByText('복사했어요. 선택한 AI 채팅에 붙여넣어 복습을 시작하세요.', { exact: true }).waitFor();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '개인정보 없는 복습 요청');
    await page.getByRole('button', { name: '최신 기록으로 다시 만들기' }).click();
    assert.equal(await page.locator('#ai-followup-draft').inputValue(), prompt);
    assert.equal(await page.getByRole('link', { name: 'ChatGPT 열기' }).getAttribute('href'), 'https://chatgpt.com/');
    assert.equal(await page.getByRole('link', { name: 'Claude 열기' }).getAttribute('href'), 'https://claude.ai/new');
    const preview = page.getByText('다음 일주일 단어 미리보기 (6개)', { exact: true });
    await preview.click();
    const words = await page.locator('.course-preview-list li strong').allTextContents();
    assert.deepEqual(words, ['concession', 'value proposition', 'payment terms', 'contract term', 'renewal', 'volume discount']);
    const stored = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), storeKey);
    assert.equal(stored.courseHistory.guest['business-advanced'][1].selfCheckedOn, '2026-12-23');
    assert.deepEqual(Object.keys(stored.courseHistory.guest['business-advanced']), ['1']);
    assert.deepEqual(stored.records, {});
    assert.equal(corrections, 1);
    await page.goto(base + '/?pack=business-advanced');
    await page.getByText('학습 완료 · 2026-12-23', { exact: true }).waitFor();
    assert.equal(await page.locator('#course-draft').count(), 0);
    assert.equal(await page.getByRole('button', { name: '읽고 학습 완료' }).count(), 0);
    await page.clock.setFixedTime(nextDay);
    await page.reload();
    await page.locator('#course-draft').waitFor();
    await page.getByLabel('학습 기록 보기').selectOption('1');
    await page.getByText('학습 완료 · 2026-12-23', { exact: true }).waitFor();
    assert.equal(await page.locator('#course-draft').count(), 0);
    await page.getByLabel('학습 기록 보기').selectOption('');
    await page.locator('#course-draft').waitFor();
    assert.match(await page.locator('label[for="course-draft"]').textContent(), /concession/);
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
});

test('AI 교정 오류는 완료·저장하지 않으며 학생 과정에는 미리보기가 없음', { timeout: 60000 }, async () => {
  const { context, page } = await makePage();
  await page.route('**/api/correct', route => route.fulfill({ status: 429, json: { error: 'AI 교정 사용 한도에 도달했어요.' } }));
  try {
    await page.goto(base + '/?pack=business-advanced');
    await page.locator('#course-draft').fill('We made a counteroffer.');
    await page.getByRole('button', { name: 'AI 교정과 예문 받기' }).click();
    await page.getByText('AI 교정 사용 한도에 도달했어요.', { exact: true }).waitFor();
    assert.equal(await page.getByRole('button', { name: '읽고 학습 완료' }).count(), 0);
    assert.equal(await page.evaluate(key => Object.keys(JSON.parse(localStorage.getItem(key) || '{}').courseHistory || {}).length, storeKey), 0);
    await page.goto(base + '/?pack=middle1');
    await page.locator('#course-draft').waitFor();
    assert.equal(await page.locator('.course-preview-list').count(), 0);
  } finally { await context.close(); }
});

test('Vocabulary 01: 첫 화면 링크 → 레슨 → 문제 채점', { timeout: 60000 }, async () => {
  const { context, page } = await makePage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base);
  await page.getByRole('link', { name: /첫 번째 레슨 protest/ }).click();
  await page.waitForURL('**/vocabulary/protest');
  assert.equal(await page.locator('#steps li').count(), 6);
  assert.equal(await page.locator('#read li').count(), 5);
  assert.equal(await page.locator('[data-audio]').count(), 15);
  assert.equal(await page.locator('[data-audio]:disabled').count(), 0);
  assert.equal(await page.evaluate(() => Object.keys(window.PROTEST_AUDIO || {}).length), 15);
  assert.equal(await page.locator('[data-say]').count(), 0);
  await page.getByLabel('반복 횟수',{exact:true}).selectOption('1');
  await page.getByLabel('재생 속도',{exact:true}).selectOption('0.8');
  // All 15 bundled clips decode as real MP3 media (no speech synthesis).
  assert.equal(await page.evaluate(async () => {
    const ctx = new AudioContext();
    try {
      const decoded = await Promise.all(Object.values(window.PROTEST_AUDIO).map(async value => {
        const bytes = Uint8Array.from(atob(value), c => c.charCodeAt(0));
        const clip = await ctx.decodeAudioData(bytes.buffer);
        return clip.duration > 0.7 && clip.duration < 30;
      }));
      return decoded.filter(Boolean).length;
    } finally { await ctx.close(); }
  }), 15);
  await page.getByRole('button', { name: '명사 protest 듣기' }).click();
  assert.equal(await page.locator('#lesson-audio').evaluate(el=>el.playbackRate),0.8);
  await page.waitForFunction(() => document.querySelector('#lesson-audio').currentTime > 0);
  await page.getByRole('button', { name: '동사 protest 듣기' }).click();
  await page.waitForFunction(() => document.querySelector('[data-audio="verb-word"]').getAttribute('aria-pressed') === 'true' && document.querySelector('#lesson-audio').currentTime > 0);

  assert.equal(await page.locator('#sound a[href*="oxfordlearnersdictionaries.com"]').count(), 2);
  assert.equal(await page.locator('#pick fieldset, #write textarea').count(), 18);
  await page.getByLabel('complained').first().check();
  assert.match(await page.locator('#fb1').textContent(), /맞았습니다/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  assert.deepEqual(errors, []);
  await context.close();
});

const vocabulary = readdirSync(new URL('../scripts/vocabulary/words/', import.meta.url)).map(f => f.replace('.mjs', '')).sort();

test('단어 레슨 02~11: 홈 링크 → 15개 음성 → 채점 → 모바일 폭', { timeout: 120000 }, async () => {
  const { context, page } = await makePage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base);
  assert.equal(await page.locator('.vocabulary-list a').count(), vocabulary.length);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.getByText('명사와 동사 · 강세가 바뀌는 단어',{exact:true}).click();
  await page.locator('.vocabulary-list a', { hasText: 'project' }).click();
  await page.waitForURL('**/vocabulary/project');
  for (const word of vocabulary) {
    await page.goto(`${base}/vocabulary/${word}`);
    assert.equal(await page.locator('#steps li').count(), 6, word);
    assert.equal(await page.locator('#read li').count(), 5, word);
    assert.equal(await page.locator('#pick fieldset, #write textarea').count(), 18, word);
    // Every button has a real, decodable MP3 behind it.
    const lengths = await page.evaluate(async () => {
      const ctx = new AudioContext();
      try {
        return await Promise.all([...document.querySelectorAll('[data-audio]')].map(async button => {
          const response = await fetch(`/audio/vocabulary/v1/${document.body.dataset.word}/${button.dataset.audio}.mp3`);
          return response.ok ? (await ctx.decodeAudioData(await response.arrayBuffer())).duration : 0;
        }));
      } finally { await ctx.close(); }
    });
    assert.equal(lengths.length, 15, word);
    assert.ok(lengths.every(s => s > 0.6 && s < 30), `${word}: ${lengths}`);
    await page.getByLabel('반복 횟수',{exact:true}).selectOption('1');
    await page.getByRole('button', { name: `동사 ${word} 듣기` }).click();
    await page.waitForFunction(() => document.querySelector('#lesson-audio').currentTime > 0);
    // Choosing every marked answer scores 10 out of 10.
    for (const question of await page.locator('#pick fieldset').all())
      await question.locator(`input[value="${await question.getAttribute('data-answer')}"]`).check();
    assert.match(await page.locator('#score').textContent(), /10문제를 풀어 10개/);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, word);
  }
  assert.deepEqual(errors, []);
  await context.close();
});

test('개인 학습: 읽기 직접 체크, 세 문장 정답 후 암기 체크, 재방문', { timeout: 60000 }, async () => {
  const { context, page } = await makePage();
  try {
    const sync = [];
    page.on('request', request => {
      if (request.url().includes('/api/device-sync')) sync.push(request.url());
    });
    await page.goto(base);
    assert.equal(await page.getByText(/보호자/).count(), 0);
    await page.getByLabel('체험용 별명').fill('solo');
    await page.getByRole('button', {name:'학습 시작', exact:true}).click();
    await page.locator('.examples .example strong').first().waitFor();
    const lines = await page.locator('.examples .example strong').allTextContents();
    assert.equal(lines.length, 3);
    await page.getByText('암기 테스트 하러 가기').click();
    await page.getByText('읽기 완료 기록').click();
    await page.getByText('읽기 완료 ✓').waitFor();
    await page.getByText('암기 테스트 시작').click();
    await page.getByText('제출하고 채점하기').click();
    assert.ok(await page.getByText('암기 완료 기록').isDisabled());
    for (const [index, text] of lines.entries()) {
      await page.getByLabel('암기 문장 '+(index+1)).fill(text);
    }
    await page.getByText('제출하고 채점하기').click();
    await page.getByText('암기 완료 기록').click();
    await page.getByText('암기 완료 ✓').waitFor();
    await page.reload();
    await page.getByText('읽기 완료 ✓').waitFor();
    assert.ok(await page.getByText('읽기 완료 ✓').isDisabled());
    assert.ok(await page.getByText('암기 완료 ✓').isDisabled());
    assert.deepEqual(sync, []);
    await page.getByLabel('모바일 학습 메뉴').getByText('홈',{exact:true}).click();
    await page.getByRole('link',{name:/나만의 영화 영어/}).click();
    await page.locator('#file').waitFor();
    await page.locator('#file').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
    await page.getByText(/파일인지 확인/).waitFor();
  } finally { await context.close(); }
});

test('English Ladder: themed sections before writing, original audio, repeat and recall', {timeout:60000}, async()=>{
  const {context,page}=await makePage();
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  try{
    await page.goto(base);
    assert.equal(await page.locator('.ladder-category').count(),23);
    const metrics=page.getByLabel('English Ladder 학습 콘텐츠 현황');
    assert.equal(await metrics.locator('.ladder-stat-card').count(),4);
    assert.deepEqual(await metrics.locator('strong').allTextContents(),['121개','1050단계','1715개','9편']);
    assert.equal(await page.getByLabel('학습 과정 바로가기').locator('.ladder-course-quick-grid a').count(),15);
    await page.getByLabel('학습 과정 바로가기').getByRole('link',{name:/생활 영어/}).click();
    assert.ok(await page.locator('#course-everyday').evaluate(el=>el.open));
    await page.locator('#course-everyday summary').click();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    for(const [group,word] of [['reading-argument','claim'],['society-environment','conserve'],['daily-consumption','afford'],['relationships-emotions','apologize'],['career','recruit'],['digital-tech','install']]){
      const section=page.locator('[data-topic="'+group+'"]');
      await section.locator('summary').click();
      assert.equal(await section.locator('.ladder-word-grid a').count(),10);
      await section.locator('a[href="/ladder/'+word+'"]').click();
      await page.waitForURL('**/ladder/'+word);
      assert.equal(await page.locator('.ladder-steps li').count(),6);
      assert.equal(await page.locator('#partners .ladder-partners span').count(),3);
      const lengths=await page.evaluate(async word=>{const ctx=new AudioContext();try{return await Promise.all(['word','1','2','3','4','5','6','example','correct'].map(async clip=>(await ctx.decodeAudioData(await (await fetch('/audio/ladder/v1/'+word+'/'+clip+'.mp3')).arrayBuffer())).duration));}finally{await ctx.close()}},word);
      assert.ok(lengths.every(x=>x>0.4));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.goto(base);
    }

    assert.equal(await page.locator('.ladder-cinema-group').count(),1);
    assert.equal(await page.locator('.ladder-cinema-group .cinema-category').count(),9);
    assert.equal(await page.locator('.ladder-cinema-group .ladder-word-grid a').count(),90);
    assert.equal(await page.locator('.ladder-word-grid a').count(),200);
    assert.ok(await page.locator('.ladder-home').evaluate(el=>el.getBoundingClientRect().top)<await page.locator('.ladder-mission-title').evaluate(el=>el.getBoundingClientRect().top));
    assert.equal(await page.getByText(/보호자/).count(),0);
    assert.equal(await page.getByRole('button',{name:'적립금',exact:true}).count(),0);
    await page.getByText('배드 데이 (Bad Day)',{exact:true}).click();
    assert.equal(await page.locator('[data-topic="bad-day"] .ladder-word-grid a').count(),10);
    await page.getByText('기브 미 섬 슈가 (Give Me Some Sugah)',{exact:true}).click();
    assert.equal(await page.locator('[data-topic="give-me-some-sugah"] .ladder-word-grid a').count(),10);
    await page.getByText('오피스 로맨스 (Office Romance)',{exact:true}).click();
    assert.equal(await page.locator('[data-topic="office-romance"] .ladder-word-grid a').count(),10);
    await page.locator('[data-topic="office-romance"] a[href="/ladder/office-romance/for-the-record"]').click();
    await page.waitForURL('**/ladder/office-romance/for-the-record');
    assert.equal(await page.getByRole('link',{name:'다음 레슨 →'}).getAttribute('href'),'/ladder/office-romance/off-chance');
    await page.goto(base);
    await page.getByText('기브 미 섬 슈가 (Give Me Some Sugah)',{exact:true}).click();
    await page.locator('[data-topic="give-me-some-sugah"] a[href="/ladder/give-me-some-sugah/hands-tied"]').click();
    await page.waitForURL('**/ladder/give-me-some-sugah/hands-tied');
    assert.equal(await page.getByRole('link',{name:'다음 레슨 →'}).getAttribute('href'),'/ladder/give-me-some-sugah/out-of-hands');
    await page.getByRole('link',{name:'다음 레슨 →'}).click();
    await page.waitForURL('**/ladder/give-me-some-sugah/out-of-hands');
    assert.equal(await page.getByRole('link',{name:'다음 레슨 →'}).getAttribute('href'),'/ladder/give-me-some-sugah/not-up-to-me');
    await page.goto(base);
    await page.locator('[data-topic="ladies-first"] summary').click();
    assert.equal(await page.locator('[data-topic="ladies-first"] .ladder-word-grid a').count(),10);
    await page.locator('[data-topic="ladies-first"] .movie-start').click();
    await page.waitForURL('**/ladder/ladies-first/stand-up-for-yourself');
    assert.equal(await page.locator('.ladder-steps li').count(),4);
    assert.equal(await page.getByLabel('영화 연결 표현').locator('li').count(),10);
    assert.equal(await page.locator('#dialogue .movie-bubble').count(),2);
    assert.ok(await page.locator('#movie-recall').isVisible());
    assert.equal(await page.getByRole('link',{name:'다음 레슨 →'}).getAttribute('href'),'/ladder/ladies-first/float-an-idea');
    await page.getByLabel('반복',{exact:true}).selectOption('1');
    await page.getByRole('button',{name:'▶ A → B 대화 이어 듣기'}).click();
    await page.getByRole('button',{name:'■ 정지'}).click();
    const audioLengths=await page.evaluate(async()=>{const ctx=new AudioContext();try{return await Promise.all(['word','1','2','3','4','example'].map(async x=>(await ctx.decodeAudioData(await (await fetch('/audio/ladder/v1/stand-up-for-yourself/'+x+'.mp3')).arrayBuffer())).duration));}finally{await ctx.close()}});
    assert.ok(audioLengths.every(x=>x>0.4));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.getByRole('link',{name:'다음 레슨 →'}).click();
    await page.waitForURL('**/ladder/ladies-first/float-an-idea');
    await page.goto(base);
    await page.locator('[data-topic="dont-say-good-luck"] summary').click();
    assert.equal(await page.locator('[data-topic="dont-say-good-luck"] .ladder-word-grid a').count(),10);
    await page.locator('[data-topic="dont-say-good-luck"] .movie-start').click();
    await page.waitForURL('**/ladder/dont-say-good-luck/go-along-with');
    assert.equal(await page.locator('.ladder-steps li').count(),4);
    assert.equal(await page.locator('#dialogue .movie-bubble').count(),2);
    assert.ok(await page.locator('#movie-recall').isVisible());
    assert.equal(await page.getByRole('link',{name:'다음 레슨 →'}).getAttribute('href'),'/ladder/dont-say-good-luck/last-minute');
    const newAudioLengths=await page.evaluate(async()=>{const ctx=new AudioContext();try{return await Promise.all(['word','1','2','3','4','example'].map(async x=>(await ctx.decodeAudioData(await (await fetch('/audio/ladder/v1/go-along-with/'+x+'.mp3')).arrayBuffer())).duration));}finally{await ctx.close()}});
    assert.ok(newAudioLengths.every(x=>x>0.4));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.goto(base);
    await page.locator('[data-topic="ray-gunn"] summary').click();
    assert.equal(await page.locator('[data-topic="ray-gunn"] .ladder-word-grid a').count(),10);
    await page.locator('[data-topic="ray-gunn"] .movie-start').click();
    await page.waitForURL('**/ladder/ray-gunn/get-to-the-bottom-of');
    assert.equal(await page.locator('.ladder-steps li').count(),4);
    assert.equal(await page.locator('#dialogue .movie-bubble').count(),2);
    assert.ok(await page.locator('#movie-recall').isVisible());
    assert.equal(await page.getByRole('link',{name:'다음 레슨 →'}).getAttribute('href'),'/ladder/ray-gunn/doesnt-add-up');
    const rayGunnAudioLengths=await page.evaluate(async()=>{const ctx=new AudioContext();try{return await Promise.all(['word','1','2','3','4','example'].map(async x=>(await ctx.decodeAudioData(await (await fetch('/audio/ladder/v1/get-to-the-bottom-of/'+x+'.mp3')).arrayBuffer())).duration));}finally{await ctx.close()}});
    assert.ok(rayGunnAudioLengths.every(x=>x>0.4));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.goto(base);
    await page.getByText('생활 영어 · 일상과 습관',{exact:true}).click();
    await page.locator('#course-everyday a[href="/ladder/practice"]').click();
    await page.waitForURL('**/ladder/practice');
    assert.equal(await page.locator('.ladder-steps li').count(),6);
    assert.equal(await page.locator('#partners .ladder-partners span').count(),3);
    await page.getByText('PRAC-tice',{exact:true}).waitFor();
    await page.getByRole('button',{name:'I practice to speak English.',exact:true}).click();
    assert.ok(await page.getByText(/다시 생각해 보세요/).isVisible());
    await page.getByRole('button',{name:'I practice speaking English.',exact:true}).click();
    assert.ok(await page.getByText(/정답이에요!/).isVisible());
    for(const clip of ['example','correct']){
      const decoded=await page.evaluate(async clip=>{
        const res=await fetch('/audio/ladder/v1/practice/'+clip+'.mp3');
        const ctx=new AudioContext();
        try{return (await ctx.decodeAudioData(await res.arrayBuffer())).duration;}finally{await ctx.close();}
      },clip);
      assert.ok(decoded>0.7);
    }
    await page.getByLabel('반복',{exact:true}).selectOption('1');
    await page.getByRole('button',{name:'1단계 듣기'}).click();
    await page.getByRole('button',{name:'1단계 듣기'}).getAttribute('aria-pressed').then(v=>assert.equal(v,'true'));
    await page.getByRole('button',{name:'■ 정지'}).click();
    const decoded=await page.evaluate(async()=>{
      const res=await fetch('/audio/ladder/v1/practice/1.mp3');
      const ctx=new AudioContext();
      try{return (await ctx.decodeAudioData(await res.arrayBuffer())).duration;}finally{await ctx.close();}
    });
    assert.ok(decoded>0.7);
    await page.getByRole('button',{name:'영어 가리고 복습'}).click();
    assert.equal(await page.getByRole('button',{name:'영어 정답 보기'}).count(),6);
    await page.getByRole('button',{name:'영어 정답 보기'}).first().click();
    assert.equal(await page.getByText('I practice English.',{exact:true}).count(),1);
    await page.getByRole('checkbox').first().check();
    await page.reload();
    assert.ok(await page.getByRole('checkbox').first().isChecked());
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(errors,[]);
  } finally {await context.close()}
});

test('public home visit counter displays aggregate counts only when available',{timeout:60000},async()=>{
  const {context,page}=await makePage();
  try{
    await page.route('**/api/public-visits',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({available:true,today:3,day:'2026-12-29'})}));
    await page.goto(base);
    await page.getByLabel('홈 방문 횟수 집계').waitFor();
    assert.match(await page.getByLabel('홈 방문 횟수 집계').innerText(),/오늘 방문 3/);
    assert.ok(await page.getByLabel('홈 방문 횟수 집계').evaluate(el=>el.getBoundingClientRect().top)>await page.locator('#writing-mission').evaluate(el=>el.getBoundingClientRect().top));
    assert.equal(await page.locator('.ladder-hero .ladder-visit-counter').count(),0);

    assert.doesNotMatch(await page.getByLabel('홈 방문 횟수 집계').innerText(),/누적/);
    await page.unroute('**/api/public-visits');
    await page.route('**/api/public-visits',route=>route.fulfill({status:503,contentType:'application/json',body:'{"available":false}'}));
    await page.reload();
    await page.waitForTimeout(300);
    assert.equal(await page.getByLabel('홈 방문 횟수 집계').count(),0);
  }finally{await context.close()}
});

test('learning navigation: direct words and films, expandable film links, supplementary practice, deep links and mobile guest access', {timeout:60000}, async()=>{
 const {context,page}=await makePage();
 try{
   await page.setViewportSize({width:1440,height:950});await page.goto(base);
   const menu=page.getByLabel('주요 학습 메뉴');
   await menu.getByRole('link',{name:/단어·문장 사다리/}).click();
   await page.waitForURL('**/#course-list');
   assert.equal(await menu.getByRole('link',{name:/단어·문장 사다리/}).getAttribute('aria-current'),'location');
   await page.waitForFunction(()=>document.getElementById('course-list')?.getBoundingClientRect().top<100);
   await menu.getByRole('link',{name:/영화 영어/}).click();await page.waitForURL('**/#course-cinema');
   assert.equal(await menu.getByRole('link',{name:/영화 영어/}).getAttribute('aria-current'),'location');
   await page.waitForFunction(()=>document.getElementById('course-cinema')?.getBoundingClientRect().top<100);
   await menu.getByText('영화별 바로가기',{exact:true}).click();
   assert.equal(await menu.locator('.sidebar-film-links a').count(),9);
   await menu.locator('a[href="/#movie-ladies-first"]').click();
   await page.waitForURL('**/#movie-ladies-first');
   await page.waitForFunction(()=>document.getElementById('movie-ladies-first')?.open===true);
   await menu.getByRole('link',{name:/영작 과정/}).click();await page.waitForURL('**/#writing-mission');
   assert.ok(await page.getByLabel('영작 과정 선택').isVisible());
   await page.getByLabel('영작 과정 선택').selectOption('business-advanced');
   await page.getByRole('button',{name:'과정 열기',exact:true}).click();await page.waitForURL('**/?pack=business-advanced');
   await page.locator('#course-draft').waitFor();assert.equal(await menu.getByRole('link',{name:/영작 과정/}).getAttribute('aria-current'),'location');
   await page.waitForFunction(()=>window.scrollY<80);
   await page.goBack();await page.waitForURL('**/#writing-mission');
   assert.ok(await page.getByLabel('영작 과정 선택').isVisible());
   await menu.getByRole('link',{name:/암기·복습/}).click();await page.waitForURL('**/#memory-practice');
   assert.ok(await page.getByLabel('체험용 별명').isVisible());
   await menu.getByRole('link',{name:/학습 홈/}).click();await page.waitForURL(base+'/');
   assert.equal(await menu.getByRole('link',{name:/학습 홈/}).getAttribute('aria-current'),'location');
   await page.goto(base+'/#movie-72-hours');await page.waitForFunction(()=>document.getElementById('movie-72-hours')?.open===true);
   await page.setViewportSize({width:390,height:844});await page.goto(base);
   const mobile=page.getByLabel('모바일 학습 메뉴');
   assert.equal(await mobile.getByRole('link').count(),5);
   await mobile.getByRole('link',{name:'영화 영어'}).click();await page.waitForURL('**/#course-cinema');
   assert.equal(await mobile.getByRole('link',{name:'영화 영어'}).getAttribute('aria-current'),'location');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await mobile.getByRole('link',{name:'영작'}).click();await page.waitForURL('**/#writing-mission');
   assert.ok(await page.getByLabel('영작 과정 선택').isVisible());
   assert.equal(await menu.getByText(/보호자|적립금/).count(),0);
 } finally{await context.close()}
});

test('반전 영단어: 기존 학습 메뉴, 100개 카드, 정답 펼치기 및 모바일', {timeout:60000}, async()=>{
  const {context,page}=await makePage();
  try{
    await page.setViewportSize({width:390,height:844});
    await page.goto(base);
    await page.getByLabel('학습 과정 바로가기').getByRole('link',{name:/반전 영단어/}).click();
    await page.waitForURL('**/surprise-words');
    assert.equal(await page.locator('.surprise-card').count(),100);
    assert.equal(await page.locator('.surprise-quiz details').count(),100);
    assert.equal(await page.locator('.surprise-group').count(),10);
    assert.equal(await page.locator('.surprise-demo > div').count(),3);
    const first=page.locator('.surprise-card').first();
    await first.locator('summary').click();
    assert.ok(await first.locator('details').evaluate(el=>el.open));
    assert.ok(await first.locator('details strong').isVisible());
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.notEqual(await first.locator('.surprise-known').evaluate(el=>getComputedStyle(el).backgroundColor),await first.locator('.surprise-quiz').evaluate(el=>getComputedStyle(el).backgroundColor));
    await page.getByRole('link',{name:'← English Ladder 전체'}).click();
    await page.waitForURL(base+'/');
    assert.ok(await page.locator('#course-surprise summary').isVisible());
    await page.locator('#course-surprise summary').click();
    await page.locator('#course-surprise a[href="/surprise-words"]').click();
    await page.waitForURL('**/surprise-words');
  }finally{await context.close()}
});

test('review dashboard resumes real incomplete checks and offers text-only workplace transfer exercises',{timeout:60000},async()=>{
  const {context,page}=await makePage();
  try{
    await page.goto(base);
    const panel=page.getByLabel('내 복습 현황');
    await panel.getByText('0/198개 레슨 전체 체크').waitFor();
    await panel.getByRole('link',{name:'새 레슨 시작 →'}).click();
    await page.waitForURL('**/ladder/practice');
    await page.getByRole('checkbox').first().check();
    await page.getByRole('link',{name:'← English Ladder 전체'}).click();
    await panel.getByText('문장 1/984단계 체크',{exact:false}).waitFor();
    await panel.getByRole('link',{name:'미완료 레슨 이어하기 →'}).click();
    await page.waitForURL('**/ladder/practice');
    await page.waitForFunction(()=>document.querySelector('.ladder-steps input[type=checkbox]')?.checked===true);
    assert.ok(await page.getByRole('checkbox').first().isChecked());
    for(const box of await page.getByRole('checkbox').all())await box.check();
    await page.getByRole('link',{name:'← English Ladder 전체'}).click();
    await panel.getByText('1/198개 레슨 전체 체크').waitFor();
    await page.goto(base+'/ladder/arrange');
    const task=page.getByLabel('실무 응용 영작',{exact:true});
    await task.getByLabel('실무 응용 영작 입력').fill('I will arrange training.');
    await task.getByText('예시 답안 보기').click();
    await task.getByText('I will arrange training for the new employees on Friday afternoon.',{exact:true}).waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }finally{await context.close()}
});

test('한 단어 두 소리: 홈 링크, 실제 음성 60개, 소리 퀴즈 및 모바일', {timeout:60000}, async()=>{
  const {context,page}=await makePage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
    await page.goto(base);
    await page.locator('#course-two-sounds summary').click();
    await page.locator('#course-two-sounds a[href="/two-sounds"]').click();
    await page.waitForURL('**/two-sounds');
    const cards=page.locator('.two-sound-card');
    assert.equal(await cards.count(),10);
    const lengths=await page.evaluate(async()=>{
      const ctx=new AudioContext();
      try{return await Promise.all([...document.querySelectorAll('.two-sound-card')].flatMap(card=>['a','b','a-sentence','b-sentence','twist','quiz'].map(async clip=>{
        const response=await fetch(`/audio/two-sounds/v1/${card.id}/${clip}.mp3`);
        return response.ok?(await ctx.decodeAudioData(await response.arrayBuffer())).duration:0;
      })))}finally{await ctx.close()}
    });
    assert.equal(lengths.length,60);
    assert.ok(lengths.every(s=>s>.5&&s<15),String(lengths));
    const tear=page.locator('#tear');
    const playing=page.waitForResponse(r=>r.url().endsWith('/two-sounds/v1/tear/b.mp3'));
    const button=page.getByRole('button',{name:'tear B 소리 듣기'});
    await button.click();
    assert.ok((await playing).ok());
    await page.waitForFunction(()=>document.querySelector('[aria-label="tear B 소리 듣기"]').getAttribute('aria-pressed')==='false');
    assert.equal(await tear.getByRole('alert').count(),0);
    await tear.getByRole('button',{name:/^B 소리/}).click();
    await tear.getByText(/다시 골라/).waitFor();
    await tear.getByRole('button',{name:/^A 소리/}).click();
    await tear.getByText(/정답이에요/).waitFor();
    await page.getByText('소리 퀴즈 10개 중 1개 맞혔어요',{exact:true}).waitFor();
    assert.equal(await page.getByText(/@[ab]/).count(),0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(errors,[]);
  }finally{await context.close()}
});
