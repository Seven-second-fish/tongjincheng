'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CaseSituation, ReviewAnalysis, ReviewContextPayload } from '@tongjincheng/shared';

const STORAGE_KEY = 'tj_case';

export type CaseState = {
  stage: string;
  goal: string;
  notes: string;
  lastReview: {
    transcript: string;
    analysis: ReviewAnalysis;
    partnerMessageHint: string;
  } | null;
};

const EMPTY: CaseState = {
  stage: '',
  goal: '',
  notes: '',
  lastReview: null,
};

type SituationCtx = {
  caseState: CaseState;
  setField: (key: 'stage' | 'goal' | 'notes', value: string) => void;
  save: (patch?: Partial<CaseState>) => void;
  clear: () => void;
  setLastReview: (transcript: string, analysis: ReviewAnalysis, partnerMessageHint?: string) => void;
  toSituationPayload: () => CaseSituation | null;
  toReviewContext: () => ReviewContextPayload | null;
  hasSituation: boolean;
};

const Ctx = createContext<SituationCtx | null>(null);

function load(): CaseState {
  if (typeof window === 'undefined') return EMPTY;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    return EMPTY;
  }
}

function persist(state: CaseState) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function SituationProvider({ children }: { children: ReactNode }) {
  const [caseState, setCaseState] = useState<CaseState>(EMPTY);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCaseState(load());
    setHydrated(true);
  }, []);

  const save = useCallback((patch?: Partial<CaseState>) => {
    setCaseState((prev) => {
      const next = { ...prev, ...patch };
      persist(next);
      return next;
    });
  }, []);

  const setField = useCallback((key: 'stage' | 'goal' | 'notes', value: string) => {
    setCaseState((prev) => {
      const next = { ...prev, [key]: value };
      persist(next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setCaseState(EMPTY);
    sessionStorage.removeItem(STORAGE_KEY);
  }, []);

  const setLastReview = useCallback(
    (transcript: string, analysis: ReviewAnalysis, partnerMessageHint?: string) => {
      setCaseState((prev) => {
        const next: CaseState = {
          ...prev,
          lastReview: {
            transcript,
            analysis,
            partnerMessageHint: partnerMessageHint || transcript.slice(0, 500),
          },
        };
        persist(next);
        return next;
      });
    },
    [],
  );

  const toSituationPayload = useCallback((): CaseSituation | null => {
    const stage = caseState.stage.trim();
    const goal = caseState.goal.trim();
    const notes = caseState.notes.trim();
    if (!stage && !goal && !notes) return null;
    return { stage: stage || null, goal: goal || null, notes: notes || null };
  }, [caseState]);

  const toReviewContext = useCallback((): ReviewContextPayload | null => {
    const a = caseState.lastReview?.analysis;
    if (!a) return null;
    return {
      summary: a.summary,
      issues: a.issues,
      partnerSignals: a.partnerSignals,
      suggestions: a.suggestions,
    };
  }, [caseState.lastReview]);

  const hasSituation = Boolean(
    caseState.stage.trim() || caseState.goal.trim() || caseState.notes.trim() || caseState.lastReview,
  );

  const value = useMemo(
    () => ({
      caseState,
      setField,
      save,
      clear,
      setLastReview,
      toSituationPayload,
      toReviewContext,
      hasSituation: hydrated && hasSituation,
    }),
    [
      caseState,
      setField,
      save,
      clear,
      setLastReview,
      toSituationPayload,
      toReviewContext,
      hasSituation,
      hydrated,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSituation() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useSituation must be used within SituationProvider');
  return ctx;
}
