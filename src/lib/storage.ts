export interface DemoAccountState {
  enrolled: boolean;
  email: string;
  secret: string;
  lastAcceptedCounter: number | null;
  skewTolerance: 0 | 1;
  replayProtection: boolean;
  verificationLog: Array<{
    id: string;
    timestamp: number;
    code: string;
    status: 'accepted' | 'rejected_code' | 'rejected_replay';
    detail: string;
  }>;
}

const DEMO_STORAGE_KEY = 'totp-lab:demo-account';

export function loadDemoState(fallbackSecret: string): DemoAccountState {
  const defaults: DemoAccountState = {
    enrolled: false,
    email: 'alex@acme.dev',
    secret: fallbackSecret,
    lastAcceptedCounter: null,
    skewTolerance: 1,
    replayProtection: true,
    verificationLog: [],
  };

  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<DemoAccountState>;
    return {
      ...defaults,
      ...parsed,
      verificationLog: Array.isArray(parsed.verificationLog)
        ? parsed.verificationLog.slice(0, 6)
        : [],
    };
  } catch {
    return defaults;
  }
}

export function saveDemoState(state: DemoAccountState): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
}

export function clearDemoState(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(DEMO_STORAGE_KEY);
}
