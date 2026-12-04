'use client';

import { useEffect, useRef, useState } from 'react';

type Snapshot<Store> = {
  available: boolean;
  connected?: boolean;
  revision?: number;
  state?: Store | null;
};

export function useDeviceSync<Store>(setStore: (store: Store) => void, emptyStore: Store) {
  const [mode, setMode] = useState<'loading' | 'offline' | 'available' | 'empty' | 'connected'>('loading');
  const [syncError, setSyncError] = useState('');
  const [busy, setBusy] = useState(false);
  const revision = useRef(-1);
  const generation = useRef(0);

  async function request(method = 'GET', body?: object) {
    return fetch('/api/device-sync', {
      method,
      cache: 'no-store',
      ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
    });
  }

  async function read(): Promise<Snapshot<Store>> {
    const response = await request();
    if (!response.ok) throw new Error('기기 동기화 기록을 불러오지 못했어요.');
    return response.json();
  }

  useEffect(() => {
    async function refresh() {
      const stamp = generation.current;
      try {
        const current = await read();
        if (generation.current !== stamp) return;
        if (!current.connected) {
          if (revision.current >= 0) setStore(emptyStore);
          revision.current = -1;
          setMode(current.available ? 'available' : 'offline');
          return;
        }
        if ((current.revision ?? 0) < revision.current) return;
        if (current.state && (current.revision ?? 0) > revision.current) {
          setStore(current.state);
          revision.current = current.revision ?? 0;
        }
        setMode(current.state ? 'connected' : 'empty');
        setSyncError('');
      } catch {
        if (generation.current === stamp) setSyncError('동기화 상태를 확인하지 못했어요. 잠시 뒤 다시 열어 주세요.');
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, 15_000);
    window.addEventListener('focus', refresh);
    return () => {
      generation.current++;
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [setStore, emptyStore]);

  async function connect(code: string) {
    generation.current++;
    setBusy(true);
    setSyncError('');
    try {
      const response = await request('POST', { code });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || '기기를 연결하지 못했어요.');
      }
      setMode('loading');
      const current = await read();
      if (!current.connected) throw new Error('보호자 세션을 열지 못했어요.');
      revision.current = current.revision ?? 0;
      if (current.state) setStore(current.state);
      setMode(current.state ? 'connected' : 'empty');
    } catch (error) {
      setSyncError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function save(change: (previous: Store) => Store, importStore?: Store) {
    const stamp = generation.current;
    for (let attempt = 0; attempt < 3; attempt++) {
      const current = await read();
      if (!current.connected || current.revision === undefined || stamp !== generation.current) {
        throw new Error('보호자 기기 연결을 확인해 주세요.');
      }
      const previous = current.state ?? emptyStore;
      if (importStore && current.state) {
        revision.current = current.revision;
        setStore(current.state);
        setMode('connected');
        throw new Error('다른 기기에서 이미 동기화를 시작했어요. 기존 서버 기록을 열었습니다.');
      }
      const next = importStore ?? change(previous);
      if (!importStore && next === previous) {
        if (current.revision >= revision.current) {
          revision.current = current.revision;
          setStore(previous);
        }
        return false;
      }
      const response = await request('PUT', { revision: current.revision, state: next });
      if (response.status === 409) continue;
      if (!response.ok) throw new Error('서버에 기록을 저장하지 못했어요.');
      const saved = await response.json();
      if (stamp !== generation.current) return false;
      if (saved.revision >= revision.current) {
        revision.current = saved.revision;
        setStore(next);
      }
      setMode('connected');
      return true;
    }
    throw new Error('다른 기기에서 기록이 바뀌었어요. 다시 시도해 주세요.');
  }

  async function start(store: Store) {
    setBusy(true);
    setSyncError('');
    try {
      await save(current => current, store);
    } catch (error) {
      setSyncError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function disconnect(local: Store) {
    generation.current++;
    setBusy(true);
    setSyncError('');
    try {
      const response = await request('DELETE');
      if (!response.ok) throw new Error('기기 연결을 해제하지 못했어요.');
      revision.current = -1;
      setStore(local);
      setMode('available');
    } catch (error) {
      setSyncError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return { mode, busy, syncError, connect, save, start, disconnect };
}
