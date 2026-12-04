'use client';

import { useEffect, useState } from 'react';

export function DeviceInvite() {
  const [invite, setInvite] = useState<{ image: string; link: string; expires: number }>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!invite) return;
    const timer = window.setTimeout(() => {
      setInvite(undefined);
      setMessage('QR이 만료됐어요. 다시 만들어 주세요.');
    }, Math.max(0, invite.expires - Date.now()));
    return () => window.clearTimeout(timer);
  }, [invite]);

  async function create() {
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/device-sync', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ invite: true }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      const link = `${window.location.origin}/#pair=${data.token}`;
      const { toDataURL } = await import('qrcode');
      setInvite({ link, expires: data.expires, image: await toDataURL(link, { width: 480, margin: 3 }) });
    } catch (error) {
      setMessage((error as Error).message || 'QR을 만들지 못했어요.');
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(invite!.link);
      setMessage('링크를 복사했어요. 가족에게만 보내 주세요.');
    } catch {
      setMessage('복사하지 못했어요. QR을 찍어 주세요.');
    }
  }

  return (
    <section className="panel device-invite">
      <h2>다른 기기 연결</h2>
      <p>연결할 휴대폰의 기본 카메라로 QR을 찍어 주세요. 5분 동안 쓸 수 있어요.</p>
      {invite ? <>
        <img src={invite.image} alt="기기 연결 QR 코드" width={240} height={240} />
        <button type="button" className="secondary" onClick={copy}>링크 복사</button>
      </> : null}
      <button type="button" className="primary" disabled={busy} onClick={create}>{invite ? '새 QR 만들기' : '연결 QR 만들기'}</button>
      {message ? <p role="status">{message}</p> : null}
    </section>
  );
}
