'use client';

import { useEffect, useRef, useState } from 'react';

type Snapshot<Store> = {
  available: boolean;
  connected?: boolean;
  revision?: number;
  state?: Store | null;
};

export function useDeviceSync<Store extends object>(setStore: (store: Store) => void, emptyStore: Store, readLocal: () => Store) {
  const [mode, setMode] = useState<'loading' | 'offline' | 'available' | 'empty' | 'connected'>('loading');
  const [syncError, setSyncError] = useState('');
  const [busy, setBusy] = useState(false);
  const revision = useRef(-1);
  const generation = useRef(0);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const reload = useRef<() => Promise<void>>(async () => {});
  const [syncedAt, setSyncedAt] = useState('');

  // 이전 버전이 저장한 기록에는 새 항목이 없을 수 있다.
  const complete = (state: Store): Store => ({ ...emptyStore, ...state });
  const markSynced = () => setSyncedAt(new Date().toLocaleTimeString('ko-KR', { hour12: false }));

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
          if (revision.current >= 0) {
            setStore(readLocal());
            setSyncError('보호자 기기 연결이 끊겼어요. 연결 코드로 다시 연결해 주세요.');
          }
          revision.current = -1;
          setMode(current.available ? 'available' : 'offline');
          return;
        }
        if ((current.revision ?? 0) < revision.current) return;
        if (current.state && (current.revision ?? 0) > revision.current) {
          setStore(complete(current.state));
          revision.current = current.revision ?? 0;
        }
        setMode(current.state ? 'connected' : 'empty');
        setSyncError('');
        markSynced();
      } catch {
        if (generation.current === stamp) setSyncError('동기화 상태를 확인하지 못했어요. 잠시 뒤 다시 열어 주세요.');
      }
    }
    reload.current = refresh;
    void refresh();
    const wake = () => { if (document.visibilityState === 'visible') void refresh(); };
    const timer = window.setInterval(wake, 5_000);
    const events = ['focus', 'online', 'pageshow'] as const;
    events.forEach(name => window.addEventListener(name, wake));
    document.addEventListener('visibilitychange', wake);
    return () => {
      generation.current++;
      window.clearInterval(timer);
      events.forEach(name => window.removeEventListener(name, wake));
      document.removeEventListener('visibilitychange', wake);
    };
  }, [setStore, emptyStore, readLocal]); // eslint-disable-line react-hooks/exhaustive-deps

  async function connect(credential: string | { pair: string }) {
    generation.current++;
    setBusy(true);
    setSyncError('');
    try {
      const response = await request('POST', typeof credential === 'string' ? { code: credential } : credential);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || '기기를 연결하지 못했어요.');
      }
      setMode('loading');
      const current = await read();
      if (!current.connected) throw new Error('보호자 세션을 열지 못했어요.');
      revision.current = current.revision ?? 0;
      if (current.state) setStore(complete(current.state));
      setMode(current.state ? 'connected' : 'empty');
      markSynced();
    } catch (error) {
      setSyncError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  // 같은 기기의 저장은 순서대로 처리해 스스로 충돌하지 않게 한다.
  function save(change: (previous: Store) => Store, importStore?: Store) {
    const result = queue.current.then(() => write(change, importStore));
    queue.current = result.catch(() => {});
    return result;
  }

  async function write(change: (previous: Store) => Store, importStore?: Store) {
    const stamp = generation.current;
    for (let attempt = 0; attempt < 5; attempt++) {
      const current = await read();
      if (!current.connected || current.revision === undefined || stamp !== generation.current) {
        throw new Error('보호자 기기 연결을 확인해 주세요.');
      }
      const previous = current.state ? complete(current.state) : emptyStore;
      if (importStore && current.state) {
        revision.current = current.revision;
        setStore(complete(current.state));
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
      markSynced();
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

  return { mode, busy, syncError, syncedAt, refresh: () => reload.current(), connect, save, start, disconnect };
}
