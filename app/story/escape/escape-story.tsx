'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { allWords, door, plain, retell, rooms, type Line, type Word } from '@/lib/escape-story';
import s from './story.module.css';

const storageKey = 'english-loop-story-escape-v1';
const last = rooms.length; // index of the front door
const places = [...rooms.map(r => r.name), door.name];
const tileOrder = [2, 0, 3, 1];

type Audio = { active: string | null; toggle: (id: string) => void };

function Play({ id, label, audio, children = '듣기' }: { id: string; label: string; audio: Audio; children?: string }) {
  const on = audio.active === id;
  return <button type="button" className={s.play} data-clip={id} aria-label={label} aria-pressed={on} onClick={() => audio.toggle(id)}>{on ? '정지' : children}</button>;
}

const Marked = ({ text }: { text: string }) => <>{text.split('*').map((part, i) => i % 2 ? <mark key={i}>{part}</mark> : <Fragment key={i}>{part}</Fragment>)}</>;

function Lines({ lines, prefix, audio }: { lines: Line[]; prefix: string; audio: Audio }) {
  const [korean, setKorean] = useState(false);
  return <>
    <ol className={s.lines}>{lines.map((line, i) => <li key={line.en}>
      <div><p lang="en"><Marked text={line.en}/></p>{korean ? <p className={s.ko}>{line.ko}</p> : null}</div>
      <Play id={`${prefix}-${i + 1}`} label={`문장 듣기: ${plain(line.en)}`} audio={audio}/>
    </li>)}</ol>
    <button type="button" className={s.quiet} aria-pressed={korean} onClick={() => setKorean(!korean)}>{korean ? '해석 숨기기' : '해석 보기'}</button>
  </>;
}

function Words({ words, room, audio }: { words: Word[]; room: number; audio: Audio }) {
  return <section><h3>이 방의 표현</h3>
    <ul className={s.words}>{words.map((w, i) => <li key={w.word}>
      <div className={s.wordTop}><strong lang="en">{w.word}</strong><Play id={`r${room}-${i + 1}-word`} label={`${w.word} 듣기`} audio={audio}/></div>
      <p>{w.ko}</p>
      <p lang="en">{w.example.en}</p><p className={s.ko}>{w.example.ko}</p>
      <Play id={`r${room}-${i + 1}-example`} label={`${w.word} 예문 듣기`} audio={audio}>예문 듣기</Play>
    </li>)}</ul>
  </section>;
}

function RoomView({ index, solved, onSolve, onNext, audio }: { index: number; solved: boolean; onSolve: () => void; onNext: () => void; audio: Audio }) {
  const room = rooms[index], n = index + 1;
  const [choice, setChoice] = useState<number | null>(solved ? room.answer : null);
  const [picked, setPicked] = useState<number[]>(solved ? room.tiles.map((_, i) => i) : []);
  const found = choice === room.answer;
  const full = picked.length === room.tiles.length;
  const right = full && picked.every((tile, i) => tile === i);

  function pick(tile: number) {
    const next = [...picked, tile];
    setPicked(next);
    if (next.length === room.tiles.length && next.every((t, i) => t === i)) onSolve();
  }

  return <>
    <Lines lines={room.lines} prefix={`r${n}-line`} audio={audio}/>
    <Words words={room.words} room={n} audio={audio}/>
    <section className={s.note}><h3>쪽지의 수수께끼</h3>
      <p className={s.riddle} lang="en">{room.riddle.en}</p>
      <Play id={`r${n}-riddle`} label="수수께끼 듣기" audio={audio}/>
      <details><summary>해석이 필요하면 펼치세요</summary><p>{room.riddle.ko}</p></details>
      <div className={s.options} role="group" aria-label="수수께끼 답 고르기">{room.options.map((o, i) => <button type="button" key={o.en} aria-pressed={choice === i} disabled={found && i !== choice} onClick={() => setChoice(i)}><b lang="en">{o.en}</b><span>{o.ko}</span></button>)}</div>
      <p role="status" className={s.feedback}>{choice === null ? '' : `${found ? '맞았어요!' : '아니에요.'} ${room.options[choice].why}`}</p>
    </section>
    {found ? <section><h3>문장을 완성하면 단서가 나옵니다</h3>
      <p>{room.tilesKo}</p>
      <div className={s.slots} lang="en" aria-label="만드는 문장">{picked.length ? picked.map(t => <span key={t}>{room.tiles[t]}</span>) : <i lang="ko">아래 조각을 순서대로 누르세요</i>}</div>
      {right ? null : <div className={s.tiles}>{tileOrder.map(t => <button type="button" lang="en" key={t} disabled={picked.includes(t)} onClick={() => pick(t)}>{room.tiles[t]}</button>)}
        <button type="button" className={s.quiet} disabled={!picked.length} onClick={() => setPicked(picked.slice(0, -1))}>하나 지우기</button></div>}
      <p role="status" className={s.feedback}>{full ? right ? '완성했어요!' : '순서가 달라요. 하나씩 지우고 다시 맞춰 보세요.' : ''}</p>
    </section> : null}
    {right ? <section className={s.clue}>
      <div className={s.digit} aria-label={`단서 숫자 ${room.digit}`}>{room.digit}</div>
      <div><p lang="en">{room.clue.en}</p><p className={s.ko}>{room.clue.ko}</p>
        <div className={s.row}><Play id={`r${n}-built`} label="완성한 문장 듣기" audio={audio}>완성한 문장 듣기</Play><Play id={`r${n}-clue`} label="단서 듣기" audio={audio}>단서 듣기</Play></div></div>
      <p className={s.tip}><b>문장 틀</b> {room.tip}</p>
      <button type="button" className={s.go} onClick={onNext}>{places[index + 1]}{index + 1 === last ? '으로' : '로'} 가기</button>
    </section> : null}
  </>;
}

function Door({ solved, onSolve, audio }: { solved: boolean; onSolve: () => void; audio: Audio }) {
  const [code, setCode] = useState(solved ? door.code : '');
  const open = code === door.code;
  function press(digit: string) {
    if (code.length === 4) return;
    const next = code + digit;
    setCode(next);
    if (next === door.code) onSolve();
  }
  return <>
    <Lines lines={door.lines} prefix="r5-line" audio={audio}/>
    <Words words={door.words} room={5} audio={audio}/>
    <section className={s.note}><h3>마지막 단서</h3>
      <p className={s.riddle} lang="en">{door.clue.en}</p>
      <Play id="r5-clue" label="마지막 단서 듣기" audio={audio}/>
      <details><summary>해석이 필요하면 펼치세요</summary><p>{door.clue.ko}</p></details>
      <ul className={s.found}>{rooms.map(r => <li key={r.digit}><b>{r.digit}</b><span lang="en">{r.options[r.answer].en.replace(/^an? /, '')}</span></li>)}</ul>
      <div className={s.screen} aria-label={`입력한 암호 ${code || '없음'}`}>{[0, 1, 2, 3].map(i => <span key={i}>{code[i] || ''}</span>)}</div>
      {open ? null : <div className={s.keypad} role="group" aria-label="암호 입력">{[...'123456789'].map(d => <button type="button" key={d} onClick={() => press(d)}>{d}</button>)}<button type="button" className={s.wide} onClick={() => setCode('')}>지우기</button></div>}
      <p role="status" className={s.feedback}>{code.length < 4 ? '' : open ? '문이 열렸어요!' : '문이 열리지 않아요. right after와 last를 다시 읽고 순서를 바꿔 보세요.'}</p>
    </section>
    {open ? <>
      <section className={s.ending}><h3>문이 열리고</h3><Lines lines={door.ending} prefix="end" audio={audio}/></section>
      <Review/>
    </> : null}
  </>;
}

function Review() {
  const [shown, setShown] = useState<string[]>([]);
  return <>
    <section><h3>내 문장으로 다시 말하기</h3>
      <p>해석만 보고 이야기 다섯 문장을 써 보세요. 쓴 글은 저장되지 않습니다.</p>
      {retell.map((line, i) => <div className={s.write} key={line.en}>
        <label htmlFor={`retell-${i}`}>{i + 1}. {line.ko}</label>
        <textarea id={`retell-${i}`} rows={2} lang="en" spellCheck={false}/>
        <details><summary>이야기 속 문장 보기</summary><p lang="en">{plain(line.en)}</p></details>
      </div>)}
    </section>
    <section><h3>표현 15개 떠올리기</h3>
      <p>뜻을 보고 영어를 먼저 말한 뒤 눌러서 확인하세요.</p>
      <ul className={s.recall}>{allWords.map(w => <li key={w.word}><button type="button" aria-expanded={shown.includes(w.word)} onClick={() => setShown(shown.includes(w.word) ? shown.filter(x => x !== w.word) : [...shown, w.word])}><span>{w.ko}</span><b lang="en">{shown.includes(w.word) ? w.word : '눌러서 확인'}</b></button></li>)}</ul>
    </section>
  </>;
}

export default function EscapeStory() {
  const [done, setDone] = useState(0); // rooms solved, 0 to 5
  const [at, setAt] = useState(0);
  const [run, setRun] = useState(0); // remounts the room on restart
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [audioError, setAudioError] = useState('');
  const player = useRef<HTMLAudioElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(storageKey));
      if (Number.isInteger(saved) && saved > 0 && saved <= places.length) { setDone(saved); setAt(Math.min(saved, last)); }
    } catch {}
    setReady(true);
  }, []);

  function save(value: number) {
    setDone(value);
    try { localStorage.setItem(storageKey, String(value)); } catch {}
  }
  function go(index: number) {
    player.current?.pause(); setActive(null); setAt(index);
    requestAnimationFrame(() => { heading.current?.focus({ preventScroll: true }); heading.current?.scrollIntoView({ block: 'start' }); });
  }
  function fail() { setActive(null); setAudioError('음성을 재생하지 못했습니다. 다시 눌러 주세요.'); }
  const audio: Audio = {
    active,
    toggle(id) {
      const el = player.current;
      if (!el) return;
      el.pause(); setAudioError('');
      if (active === id) { setActive(null); return; }
      setActive(id);
      el.src = `/audio/story/v1/escape/${id}.mp3`;
      // Switching clips aborts the previous play(); only a real failure is reported.
      el.play().catch(error => { if (error.name !== 'AbortError') fail(); });
    },
  };
  const place = at === last ? door : rooms[at];

  return <main className={s.page}>
    <div className={s.home}><a href="/">english loop.</a><a href="/">오늘 학습으로</a></div>
    <header className={s.header}>
      <div><h1>한밤의 학교 탈출</h1>
        <p>도서관에서 깜빡 잠든 사이 학교 문이 잠겼습니다. 쪽지의 수수께끼를 영어로 풀어 숫자 네 개를 모으면 나갈 수 있어요.</p></div>
      <nav className={s.school} aria-label="방 이동"><div className={s.roof} aria-hidden="true"/>
        <ol>{places.map((name, i) => <li key={name} className={i === last ? s.door : undefined}>
          <button type="button" className={i < done ? s.lit : undefined} disabled={i > done} aria-current={i === at ? 'step' : undefined} onClick={() => go(i)}>
            <b aria-hidden="true">{i === last ? (done > last ? '열림' : '잠김') : i < done ? rooms[i].digit : '?'}</b><span>{name}</span></button></li>)}</ol>
      </nav>
    </header>
    <article className={s.room}>
      <p className={s.time}>{place.time}</p>
      <h2 ref={heading} tabIndex={-1}>{place.name} <span lang="en">{place.en}</span></h2>
      {!ready ? null : at === last
        ? <Door solved={done > last} onSolve={() => save(places.length)} audio={audio}/>
        : <RoomView key={`${run}-${at}`} index={at} solved={at < done} onSolve={() => save(Math.max(done, at + 1))} onNext={() => go(at + 1)} audio={audio}/>}
      <p role="status" className={s.feedback}>{audioError}</p>
      <audio ref={player} preload="none" onEnded={() => setActive(null)}/>
      {done ? <button type="button" className={s.quiet} onClick={() => { save(0); setRun(run + 1); go(0); }}>처음부터 다시 하기</button> : null}
      <p className={s.small}>어디까지 풀었는지는 이 브라우저에만 저장됩니다. 적립금과는 연결되지 않습니다. 음성은 미리 제작한 미국식 영어입니다.</p>
      <p className={s.small}><a href="/terms">이용약관</a> · <a href="/privacy">개인정보처리방침</a> · © 2026 English Loop AI</p>
    </article>
  </main>;
}
