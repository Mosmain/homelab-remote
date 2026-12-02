import { useCallback, useEffect, useRef, useState } from 'react';
import { readProfile, saveProfile } from '../connection/storage';
import type { Profile } from '../connection/profile';
import { demo } from '../vpn/demo';
import { connect } from '../vpn/http';
import { verifyConnection } from '../connection/pairing';
import { Platform } from 'react-native';
import type { Command, Snapshot, VpnClient } from '../vpn/model';

export function useRemote() {
  const [client] = useState(demo);
  const api = useRef<VpnClient>(client);
  const lock = useRef(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState('');
  const [needsSetup, setNeedsSetup] = useState(true);

  const run = useCallback(async (work: () => Promise<void>) => {
    if (lock.current) return false;
    lock.current = true;
    const indicator = setTimeout(() => setBusy(true), 350);
    try {
      await work();
      return true;
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Запрос не выполнен');
      return false;
    } finally {
      clearTimeout(indicator);
      lock.current = false;
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void run(async () => {
      try {
        const saved = await readProfile();
        if (saved) {
          api.current = connect(saved);
          setProfile(saved);
          setNeedsSetup(false);
        }
      } finally {
        setReady(true);
      }
      setSnapshot(await api.current.status());
    });
  }, [run]);

  function changeProfile(input: Profile | null, label = Platform.OS === 'ios' ? 'iPhone' : Platform.OS === 'android' ? 'Android' : 'Браузер') {
    return run(async () => {
      const verified = input ? await verifyConnection(input, label) : null;
      const next = verified?.profile ?? null;
      const candidate = next ? connect(next) : demo();
      const state = verified ? verified.snapshot : await candidate.status();
      await saveProfile(next);
      api.current = candidate;
      setProfile(next);
      setNeedsSetup(false);
      setSnapshot(state);
      setNotice('');
      if (next && !state) {
        try {
          setSnapshot(await candidate.status());
        } catch {
          setNotice('Устройство привязано. Обновите экран, чтобы получить состояние шлюза.');
        }
      }
    });
  }

  function execute(command: Command) {
    return run(async () => {
      const result = await api.current.execute(command);
      setSnapshot(await api.current.status());
      setNotice(result);
    });
  }

  const reload = () => run(async () => {
    setSnapshot(await api.current.status());
    setNotice('');
  });
  return {ready, profile, snapshot, busy, notice, needsSetup, changeProfile, execute, reload};
}
