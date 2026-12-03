import { LoaderCircle, Sparkles, Volume2 } from 'lucide-react';

type WordCardProps = {
  word: string;
  meaning: string;
  tag: string;
  pronunciation?: string;
  related?: string;
  loading?: boolean;
  onPlay: () => void;
};

export function WordCard({ word, meaning, tag, pronunciation, related, loading, onPlay }: WordCardProps) {
  return (
    <div className="word-card">
      <div className="word-info">
        <span className="word-tag"><Sparkles size={13} aria-hidden="true" /> {tag}</span>
        <div className="word-row">
          <h3 lang="en">{word}</h3>
          <button type="button" className="speak" aria-label="단어 발음 듣기" aria-busy={loading} disabled={loading} onClick={onPlay}>
            {loading ? <LoaderCircle size={21} aria-hidden="true" /> : <Volume2 size={22} aria-hidden="true" />}
          </button>
        </div>
        {pronunciation ? <div className="phonetics">{pronunciation}</div> : null}
        <div className="meaning">{meaning}</div>
        {related ? <p className="derivation"><span>함께 익힐 표현</span> <span lang="en">{related}</span></p> : null}
      </div>
      <div className="word-decor" aria-hidden="true">ABC<i>✦</i></div>
    </div>
  );
}
