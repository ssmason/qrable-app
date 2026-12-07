import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';

import { api, ApiError } from '@/api/client';
import type { PriceList } from '@/api/types';

type Store = {
  list: PriceList | null;
  loading: boolean;
  load: () => Promise<void>;
  /** Runs a write with the current revision; on a clash, shows the latest list. */
  change: (write: (revision: string) => Promise<PriceList>) => Promise<boolean>;
  undo: () => Promise<void>;
};

const PriceListContext = createContext<Store | null>(null);

export function PriceListProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<PriceList | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setList(await api.priceList());
    } catch (error) {
      Alert.alert('Could not load your price list', (error as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  const change = useCallback(
    async (write: (revision: string) => Promise<PriceList>) => {
      if (!list) return false;
      try {
        setList(await write(list.revision));
        return true;
      } catch (error) {
        if (error instanceof ApiError && error.code === 'revision_mismatch') {
          setList(error.data as PriceList);
          Alert.alert('Updated elsewhere', 'Your price list was changed somewhere else. Here is the latest version - please try again.');
        } else {
          Alert.alert('Not saved', (error as Error).message);
        }
        return false;
      }
    },
    [list],
  );

  const undo = useCallback(async () => {
    try {
      const result = await api.undo();
      setList({ revision: result.revision, entries: result.entries });
      Alert.alert('Undone', result.undone);
    } catch (error) {
      Alert.alert('Nothing undone', (error as Error).message);
    }
  }, []);

  const value = useMemo(() => ({ list, loading, load, change, undo }), [list, loading, load, change, undo]);

  return <PriceListContext.Provider value={value}>{children}</PriceListContext.Provider>;
}

export function usePriceList(): Store {
  const store = useContext(PriceListContext);
  if (!store) throw new Error('usePriceList must be used inside PriceListProvider');
  return store;
}
