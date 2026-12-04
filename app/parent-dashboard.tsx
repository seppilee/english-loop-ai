'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, GraduationCap, LockKeyhole, ShieldCheck } from 'lucide-react';
import { DeviceInvite } from './device-invite';
import type { StudySentence } from '@/lib/course-learning';
import { earnedForDay, hintCost, reward, type MissionAward, type RewardDay } from '@/lib/study-rewards';

export type ParentPin = { salt: string; hash: string };
export type PayoutReceipt = { date: string; amount: number };
export type AnswerSet = { title: string; sentences: readonly StudySentence[] };
export type ParentStudent = {
  name: string;
  balance: number;
  today?: RewardDay;
  lastPayout?: PayoutReceipt;
  answers: AnswerSet[];
  courses: { title: string; done: number; total: number; lastDate?: string; current: boolean }[];
};

type Props = {
  pin?: ParentPin;
  isSynced?: boolean;
  syncedAt?: string;
  syncError?: string;
  onRefresh: () => Promise<void>;
  saveError?: string;
  students: ParentStudent[];
  onPin: (pin: ParentPin) => Promise<boolean>;
  onChangePin: (pin: ParentPin) => Promise<boolean>;
  onApprove: (name: string, award: MissionAward) => Promise<boolean>;
  onPayout: (name: string, balance: number) => Promise<boolean>;
  onExit: () => void;
};

async function hashPin(pin: string, salt: string) {
  const data = new TextEncoder().encode(salt + ':' + pin);
  const buffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, '0')).join('');
}

function won(amount: number) {
  return amount.toLocaleString('ko-KR') + '원';
}

export function ParentDashboard({ pin, isSynced, syncedAt, syncError, onRefresh, saveError, students, onPin, onChangePin, onApprove, onPayout, onExit }: Props) {
  const [unlocked, setUnlocked] = useState(false);
  const [code, setCode] = useState('');
  const [confirmCode, setConfirmCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const [newPin, setNewPin] = useState('');
  const [pinNotice, setPinNotice] = useState('');

  async function changePin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\d{6}$/.test(newPin)) { setPinNotice('숫자 6자리를 입력해 주세요.'); return; }
    const salt = crypto.randomUUID();
    if (await onChangePin({ salt, hash: await hashPin(newPin, salt) })) {
      setNewPin('');
      setPinNotice('PIN을 바꿨어요.');
    } else setPinNotice('PIN을 바꾸지 못했어요. 다시 시도해 주세요.');
  }

  async function enter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!/^\d{6}$/.test(code) || (!pin && code !== confirmCode)) {
      setMessage(pin ? '숫자 6자리를 입력해 주세요.' : '같은 숫자 6자리를 두 번 입력해 주세요.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const salt = pin?.salt ?? crypto.randomUUID();
      const hash = await hashPin(code, salt);
      if ((pin && hash !== pin.hash) || (!pin && !await onPin({ salt, hash }))) {
        setMessage('PIN을 확인하고 다시 시도해 주세요.');
        return;
      }
      setUnlocked(true);
      setCode('');
      setConfirmCode('');
    } catch {
      setMessage('PIN을 확인할 수 없어요. 새로고침한 뒤 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="guardian-page">
      <header className="guardian-header">
        <span className="guardian-brand"><GraduationCap size={23} aria-hidden="true" /> English Loop AI</span>
        <button className="secondary" onClick={onExit}>학생 화면으로</button>
      </header>
      <div className="guardian-content">
        <h1>학부모 관리자</h1>
        <p>{isSynced?'연결된 보호자 기기에서 같은 학습 기록을 확인할 수 있어요.':'같은 브라우저에 저장된 체험 기록을 확인할 수 있어요.'} 실제 학생 개인정보는 입력하지 마세요.</p>
        {isSynced ? <p role="status">마지막 확인 {syncedAt || '-'} <button type="button" className="secondary" onClick={() => void onRefresh()}>지금 동기화</button></p>
          : <p className="message">이 기기는 아직 연결되지 않았어요. 학생 화면의 ‘보호자 기기 동기화’에서 연결 코드를 입력해 주세요.</p>}
        {syncError ? <p role="alert">{syncError}</p> : null}
        {saveError ? <p role="alert">{saveError}</p> : null}
        {unlocked ? <>
          <div className="guardian-actions">
            <h2>학생별 학습과 적립금</h2>
            <button className="secondary" onClick={() => setUnlocked(false)}><LockKeyhole size={16} aria-hidden="true" /> 잠그기</button>
          </div>
          {students.length ? students.map(student => (
            <StudentApproval key={student.name} student={student} onApprove={onApprove} onPayout={onPayout} />
          )) : <p className="panel">학생 화면에서 체험용 별명으로 시작하면 여기에 표시돼요.</p>}
          {isSynced ? <DeviceInvite /> : null}
          <details className="panel">
            <summary>PIN 변경</summary>
            <form className="guardian-pin" onSubmit={changePin}>
              <label>새 숫자 6자리 PIN<input type="password" inputMode="numeric" maxLength={6} autoComplete="new-password" value={newPin} onChange={event => setNewPin(event.target.value)} /></label>
              <button type="submit" className="secondary">새 PIN 저장</button>
              {pinNotice ? <p role="status">{pinNotice}</p> : null}
            </form>
          </details>
        </> : <form className="panel guardian-pin" onSubmit={enter}>
          <h2>{pin ? '보호자 PIN 입력' : '보호자 PIN 만들기'}</h2>
          <label>숫자 6자리 PIN<input type="password" inputMode="numeric" maxLength={6} autoComplete={pin ? 'current-password' : 'new-password'} value={code} onChange={event => setCode(event.target.value)} /></label>
          {!pin ? <label>PIN 다시 입력<input type="password" inputMode="numeric" maxLength={6} autoComplete="new-password" value={confirmCode} onChange={event => setConfirmCode(event.target.value)} /></label> : null}
          <button type="submit" className="primary" disabled={busy}>{pin ? '보호자 화면 열기' : 'PIN 저장하고 시작하기'}</button>
          {message ? <p role="alert" className="message error">{message}</p> : null}
        </form>}
      </div>
    </main>
  );
}

function StudentApproval({ student, onApprove, onPayout }: {
  student: ParentStudent;
  onApprove: Props['onApprove'];
  onPayout: Props['onPayout'];
}) {
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);

  async function approve(award: MissionAward) {
    setPending(true);
    const saved = await onApprove(student.name, award);
    setMessage(saved ? '보호자 확인과 적립을 기록했어요.' : '기록이 이미 있거나 저장할 수 없어요.');
    setPending(false);
  }

  async function payout() {
    if (!window.confirm(`${student.name}에게 ${won(student.balance)}을 실제로 송금했나요? 확인하면 이 금액을 지급 완료로 기록해요.`)) return;
    setPending(true);
    const saved = await onPayout(student.name, student.balance);
    setMessage(saved ? '송금 완료를 기록했어요.' : '잔액이 변경됐거나 기록을 저장할 수 없어요. 다시 확인해 주세요.');
    setPending(false);
  }

  return (
    <article className="panel guardian-student">
      <div className="guardian-actions"><h3>{student.name}</h3><strong>미지급 잔액 {won(student.balance)}</strong></div>
      {student.courses.length ? <ul>{student.courses.map(course => <li key={course.title}>{course.current ? <strong>현재 과정 · </strong> : null}{course.title} {course.done}/{course.total}회{course.lastDate ? ` · 최근 ${course.lastDate}` : ''}</li>)}</ul> : <p>아직 시작한 영작 과정이 없어요.</p>}
      <p>오늘 순적립 {won(earnedForDay(student.today))} · 힌트 차감 {won(hintCost(student.today))}</p>
      <p>영작 {student.today?.writingAward ? '500원 적립' : '확인된 영작 적립 없음'}</p>
      <div className="guardian-actions">
        <button className="secondary" disabled={pending || student.today?.reading} onClick={() => approve('reading')}>
          {student.today?.reading ? <><CheckCircle2 size={16} aria-hidden="true" /> 읽기 확인 완료</> : `소리 내어 읽기 확인 · +${won(reward.reading)}`}
        </button>
        <button className="secondary" disabled={pending || student.today?.memory} onClick={() => approve('memory')}>
          {student.today?.memory ? <><CheckCircle2 size={16} aria-hidden="true" /> 암기 확인 완료</> : `세 문장 암기 확인 · +${won(reward.memory)}`}
        </button>
      </div>
      <p>아이가 보호자 앞에서 읽거나 외운 것을 직접 확인한 뒤 눌러 주세요.</p>
      <details className="course-recall guardian-answers">
        <summary>정답 보기</summary>
        <div className="course-recall-body">
          {student.answers.map(set => <div key={set.title}>
            <h4>{set.title}</h4>
            <ol>{set.sentences.map((sentence, index) => <li key={index}><strong lang="en">{sentence.english}</strong><p>{sentence.korean}</p></li>)}</ol>
          </div>)}
        </div>
      </details>
      <div className="guardian-actions">
        <button className="primary" disabled={pending || student.balance <= 0} onClick={payout}><ShieldCheck size={16} aria-hidden="true" /> 송금 완료 기록</button>
        {student.lastPayout ? <small>최근 지급 {student.lastPayout.date} · {won(student.lastPayout.amount)}</small> : null}
      </div>
      {message ? <p role="status">{message}</p> : null}
    </article>
  );
}
