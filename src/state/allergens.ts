import { useEffect, useState } from 'react';

import { api } from '@/api/client';
import type { Allergen } from '@/api/types';

let cached: Allergen[] | null = null;

/** The allergens an item can declare (loaded once per app run). */
export function useAllergens(): Allergen[] {
  const [list, setList] = useState<Allergen[]>(cached ?? []);

  useEffect(() => {
    if (cached) return;
    api
      .allergens()
      .then(({ allergens }) => {
        cached = allergens;
        setList(allergens);
      })
      .catch(() => undefined);
  }, []);

  return list;
}
