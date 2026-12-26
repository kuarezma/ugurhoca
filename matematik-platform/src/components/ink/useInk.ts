'use client';

import { useCallback, useState } from 'react';
import {
  emptyInkDoc,
  hasInk,
  inkReducer,
  type InkAction,
  type InkDoc,
} from '@/lib/ink/ink';

// Yalnız bellek: sayfa kapanınca veya yenilenince silinir; sunucuya gitmez.
const docs = new Map<string, InkDoc>();
let warnsOnLeave = false;

function warnBeforeLeaving() {
  if (warnsOnLeave) return;
  warnsOnLeave = true;
  window.addEventListener('beforeunload', (event) => {
    if ([...docs.values()].some((doc) => hasInk(doc.items))) {
      event.preventDefault();
    }
  });
}

export function useInk(key: string) {
  const [, setVersion] = useState(0);
  const dispatch = useCallback(
    (action: InkAction) => {
      docs.set(key, inkReducer(docs.get(key) ?? emptyInkDoc, action));
      if (action.type === 'add') warnBeforeLeaving();
      setVersion((version) => version + 1);
    },
    [key],
  );
  return [docs.get(key) ?? emptyInkDoc, dispatch] as const;
}
