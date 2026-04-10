'use client';

import { createContext, useContext } from 'react';
import type { Lang } from './types';

const LangContext = createContext<Lang>('EN');

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useLang(): Lang {
  return useContext(LangContext);
}
