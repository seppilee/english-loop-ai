'use client';
import { useEffect, useRef, useState } from 'react';
import { plain, twoSoundWords, type TwoSoundClip } from '@/lib/two-sounds';

export function TwoSoundCards() {
  const [playing, setPlaying] = useState('');
  const [failed, setFailed] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const audio = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => audio.current?.pause(), []);

  function play(word: string, clip: TwoSoundClip) {
    const id = `${word}/${clip}`;
    const speaker = audio.current ?? new Audio();
    audio.current = speaker;
    const fail = (error?: unknown) => {
      // Starting another clip aborts the earlier play(); that is not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setPlaying(''); setFailed(word);
    };
    setFailed(''); setPlaying(id);
    speaker.onended = () => setPlaying('');
    speaker.onerror = () => fail();
    speaker.src = `/audio/two-sounds/v1/${id}.mp3`;
    speaker.play().catch(fail);
  }
  const listen = (word: string, clip: TwoSoundClip, label: string, text: string) => (
    <button type="button" className="ladder-button" aria-label={label} aria-pressed={playing === `${word}/${clip}`} onClick={() => play(word, clip)}>▶ {text}</button>
  );
  const solved = twoSoundWords.filter(item => answers[item.word] === item.quiz.answer).length;

  return <>
    <p className="two-sound-score" role="status">소리 퀴즈 {twoSoundWords.length}개 중 {solved}개 맞혔어요</p>
    <div className="surprise-grid">{twoSoundWords.map(({ word, sounds, twist, quiz, tip }) => {
      const answer = answers[word];
      const right = answer === quiz.answer;
      return <article key={word} id={word} className="ladder-detail-card surprise-card two-sound-card">
        <span className="ladder-detail-kicker">ONE SPELLING · TWO SOUNDS</span>
        <h2 lang="en">{word}</h2>
        {sounds.map((sound, i) => {
          const clip = i ? 'b' : 'a', name = i ? 'B' : 'A';
          return <div key={clip} className={i ? 'surprise-quiz' : 'surprise-known'}>
            <small>{name} 소리 · {sound.pos}</small>
            <strong>{sound.meaning}</strong>
            <p><span lang="en">{sound.ipa}</span> · {sound.hint}</p>
            <p lang="en">{plain(sound.english)}</p>
            <p>{sound.korean}</p>
            <div className="two-sound-actions">
              {listen(word, clip, `${word} ${name} 소리 듣기`, '단어')}
              {listen(word, `${clip}-sentence`, `${word} ${name} 예문 듣기`, '예문')}
            </div>
          </div>;
        })}
        <div className="two-sound-twist">
          <small>한 문장에 두 소리</small>
          <p lang="en">{plain(twist.english)}</p>
          <p>{twist.korean}</p>
          {listen(word, 'twist', `${word} 두 소리 문장 듣기`, '두 소리 이어 듣기')}
        </div>
        <fieldset className="two-sound-quiz">
          <legend>소리 퀴즈 · 이 문장의 {word}는 어떤 소리일까요?</legend>
          <p lang="en">{plain(quiz.english)}</p>
          <div className="ladder-quiz-options">{sounds.map((sound, i) => {
            const value = i ? 'b' : 'a';
            return <button type="button" key={value} aria-pressed={answer === value} className={answer === value ? (right ? 'right' : 'wrong') : ''}
              onClick={() => { setAnswers(old => ({ ...old, [word]: value })); play(word, value === quiz.answer ? 'quiz' : value); }}>{i ? 'B' : 'A'} 소리 <span lang="en">{sound.ipa}</span></button>;
          })}</div>
          <p role="status">{!answer ? '' : right ? `정답이에요! ${quiz.korean}` : '방금 들은 소리는 뜻이 달라요. 다시 골라 보세요.'}</p>
        </fieldset>
        <p className="ladder-tip">{tip}</p>
        {failed === word && <p role="alert">음성을 재생하지 못했어요. 다시 눌러 주세요.</p>}
        <a className="ladder-dictionary" href={`https://dictionary.cambridge.org/dictionary/english/${word}`} target="_blank" rel="noreferrer">Cambridge 사전에서 확인 ↗</a>
      </article>;
    })}</div>
  </>;
}
