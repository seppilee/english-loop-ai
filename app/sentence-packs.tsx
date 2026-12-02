'use client';

import { useState } from 'react';
import { businessUnits } from '@/lib/business-sentences';
import { examUnits } from '@/lib/exam-sentences';
import { normalizeSentence } from '@/lib/lesson';

type Unit = {
  title: string;
  sentences: { id: string; english: string; korean: string; hints: string[]; focus: string }[];
};

const packs: Record<'exam' | 'business', { title: string; description: string; units: Unit[] }> = {
  exam: {
    title: '수능 대비 1,000문장',
    description: '독해에 자주 쓰이는 구문을 주제별 연습 문장으로 익혀요.',
    units: examUnits,
  },
  business: {
    title: '기초 비즈니스 회화 100문장',
    description: '인사, 일정 조율, 이메일, 전화처럼 직장에서 바로 쓰는 표현을 연습해요.',
    units: businessUnits,
  },
};

type PackId = keyof typeof packs;

type ProgressProps = {
  mastered: readonly string[];
  onMaster: (id: string) => void;
};

export function SentencePacks({ initialPack, mastered, onMaster }: ProgressProps & { initialPack: PackId }) {
  const [packId, setPackId] = useState(initialPack);
  const [unitIndex, setUnitIndex] = useState(0);
  const pack = packs[packId];
  const unit = pack.units[unitIndex];
  const completed = new Set(mastered);
  const sentences = pack.units.flatMap(item => item.sentences);
  const count = sentences.filter(sentence => completed.has(sentence.id)).length;

  return (
    <section aria-labelledby="pack-title" className="sentence-pack">
      <div className="section-heading"><h2 id="pack-title">문장 암기 패키지</h2></div>
      <div className="pack-choices">
        {(Object.keys(packs) as PackId[]).map(id => (
          <button
            key={id}
            type="button"
            className="secondary"
            aria-pressed={id === packId}
            onClick={() => {
              setPackId(id);
              setUnitIndex(0);
            }}
          >{packs[id].title}</button>
        ))}
      </div>
      <div className="panel pack-overview">
        <h3>{pack.title}</h3>
        <p>{pack.description} 한국어 뜻을 보고 기준 문장을 입력해 보세요.</p>
        <div className="progress-line"><span>암기 확인</span><strong>{count.toLocaleString('ko-KR')} / {sentences.length.toLocaleString('ko-KR')}</strong></div>
        <progress className="pack-meter" aria-label="패키지 암기 진도" max={sentences.length} value={count} />
        <label className="pack-unit">
          주제 선택
          <select value={unitIndex} onChange={event => setUnitIndex(Number(event.target.value))}>
            {pack.units.map((item, index) => (
              <option key={item.title} value={index}>
                {index + 1}. {item.title} ({item.sentences.filter(sentence => completed.has(sentence.id)).length}/{item.sentences.length})
              </option>
            ))}
          </select>
        </label>
      </div>
      <SentencePractice key={`${packId}-${unitIndex}`} unit={unit} mastered={completed} onMaster={onMaster} />
    </section>
  );
}

function SentencePractice({ unit, mastered, onMaster }: {
  unit: Unit;
  mastered: ReadonlySet<string>;
  onMaster: ProgressProps['onMaster'];
}) {
  const [index, setIndex] = useState(() => Math.max(0, unit.sentences.findIndex(sentence => !mastered.has(sentence.id))));
  const sentence = unit.sentences[index];

  return (
    <div className="panel pack-practice">
      <div className="pack-practice-heading">
        <strong>{unit.title}</strong>
        <span>{index + 1} / {unit.sentences.length}</span>
      </div>
      <SentenceCard key={sentence.id} unit={unit} index={index} mastered={mastered.has(sentence.id)} onMaster={onMaster} />
      <div className="pack-navigation">
        <button type="button" className="secondary" onClick={() => setIndex(index - 1)} disabled={index === 0}>이전 문장</button>
        <button type="button" className="secondary" onClick={() => setIndex(index + 1)} disabled={index === unit.sentences.length - 1}>다음 문장</button>
      </div>
    </div>
  );
}

function SentenceCard({ unit, index, mastered, onMaster }: {
  unit: Unit;
  index: number;
  mastered: boolean;
  onMaster: ProgressProps['onMaster'];
}) {
  const sentence = unit.sentences[index];
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<'correct' | 'incorrect'>();
  const [reveal, setReveal] = useState<'hint' | 'answer'>();

  function checkAnswer() {
    setReveal(undefined);
    if (normalizeSentence(answer) === normalizeSentence(sentence.english)) {
      onMaster(sentence.id);
      setResult('correct');
    } else {
      setResult('incorrect');
    }
  }

  return (
    <div className="test-item pack-card">
      <div className="pack-practice-heading">
        <span className="test-number">{sentence.focus}</span>
        {mastered ? <span className="pack-mastered">암기 확인 완료</span> : null}
      </div>
      <p id="pack-korean">{sentence.korean}</p>
      <textarea
        lang="en"
        aria-label="패키지 영어 문장"
        aria-describedby="pack-korean pack-result"
        aria-invalid={result === 'incorrect' || undefined}
        placeholder="영어 문장을 입력하세요"
        autoCapitalize="off"
        autoComplete="off"
        spellCheck={false}
        value={answer}
        onChange={event => {
          setAnswer(event.target.value);
          setResult(undefined);
        }}
      />
      <div id="pack-result" aria-live="polite">
        {result === 'correct' ? <p className="pack-mastered">정답이에요. 암기 진도에 기록했어요.</p> : null}
        {result === 'incorrect' ? <p className="memory-feedback">정답 문장과 달라요. 힌트를 보고 다시 입력해 보세요.</p> : null}
      </div>
      <div className="memory-actions">
        <button type="button" className="secondary" aria-expanded={reveal === 'hint'} aria-controls="pack-hint" onClick={() => setReveal(reveal === 'hint' ? undefined : 'hint')}>힌트</button>
        <button type="button" className="secondary" aria-expanded={reveal === 'answer'} aria-controls="pack-answer" onClick={() => setReveal(reveal === 'answer' ? undefined : 'answer')}>정답 보기</button>
        <button type="button" className="primary" onClick={checkAnswer} disabled={!answer.trim()}>채점하기</button>
      </div>
      <div id="pack-hint" className="memory-reveal" hidden={reveal !== 'hint'}>
        <span>순서를 섞은 단어·구문</span>
        <ul lang="en">{sentence.hints.map((hint, i) => <li key={i}>{hint}</li>)}</ul>
      </div>
      <div id="pack-answer" className="memory-reveal" hidden={reveal !== 'answer'}>
        <span>정답 문장</span>
        <p lang="en">{sentence.english}</p>
      </div>
    </div>
  );
}
