import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ArticlePage } from './components/ArticlePage';
import { CaliberTracePane } from './components/CaliberTracePane';
import { ChronometerPane } from './components/ChronometerPane';
import { FaqPane } from './components/FaqPane';
import { Header } from './components/Header';
import { VerifierPane } from './components/VerifierPane';
import { generateRandomSecret, isValidBase32 } from './lib/base32';
import { computeTotpTrace, type TotpConfig, type TotpTrace } from './lib/totp';

function normalizePath(pathname: string): '/' | '/article' {
  return pathname.replace(/\/+$/, '') === '/article' ? '/article' : '/';
}

export function App() {
  const [currentPath, setCurrentPath] = useState<'/' | '/article'>(() =>
    normalizePath(window.location.pathname),
  );
  const [config, setConfig] = useState<TotpConfig>(() => ({
    secret: generateRandomSecret(20),
    algorithm: 'SHA-1',
    digits: 6,
    period: 30,
    issuer: 'TOTP Lab',
    accountName: 'alex@acme.dev',
  }));

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    document.title =
      currentPath === '/article'
        ? 'How TOTP Works (RFC 6238 Deep Dive) - TOTP Lab'
        : 'TOTP Lab: How TOTP Works (RFC 6238 Live Trace & 2FA Verifier)';
  }, [currentPath]);

  const navigate = (to: '/' | '/article') => {
    if (to === currentPath) return;
    window.history.pushState(null, '', to);
    setCurrentPath(to);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const [isFrozen, setIsFrozen] = useState(false);
  const [frozenAtMs, setFrozenAtMs] = useState<number>(() => Date.now());
  const [timeOffsetSec, setTimeOffsetSec] = useState(0);
  const [trace, setTrace] = useState<TotpTrace | null>(null);
  const [adjacentCodes, setAdjacentCodes] = useState<{ prev: string; next: string } | null>(null);
  const [secretError, setSecretError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const refresh = async () => {
      if (!isValidBase32(config.secret)) {
        if (active) {
          setTrace(null);
          setAdjacentCodes(null);
          setSecretError('Use valid RFC 4648 Base32 characters (A–Z and 2–7).');
        }
        return;
      }

      const baseMs = isFrozen ? frozenAtMs : Date.now();
      const effectiveMs = baseMs + timeOffsetSec * 1000;
      const stepMs = config.period * 1000;

      try {
        const [nextTrace, prevTrace, futureTrace] = await Promise.all([
          computeTotpTrace(config, effectiveMs),
          computeTotpTrace(config, effectiveMs - stepMs),
          computeTotpTrace(config, effectiveMs + stepMs),
        ]);
        if (active) {
          setTrace(nextTrace);
          setAdjacentCodes({ prev: prevTrace.code, next: futureTrace.code });
          setSecretError(null);
        }
      } catch (err) {
        if (active) {
          setTrace(null);
          setAdjacentCodes(null);
          setSecretError(err instanceof Error ? err.message : 'Unable to compute TOTP.');
        }
      }
    };

    refresh();

    if (isFrozen) {
      return () => {
        active = false;
      };
    }

    const interval = window.setInterval(refresh, 150);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [config, isFrozen, frozenAtMs, timeOffsetSec]);

  const handleToggleFreeze = () => {
    if (!isFrozen) {
      setFrozenAtMs(Date.now());
      setIsFrozen(true);
    } else {
      setIsFrozen(false);
    }
  };

  const handleAdjustOffset = (deltaSec: number | null) => {
    if (deltaSec === null) {
      setTimeOffsetSec(0);
    } else {
      setTimeOffsetSec((prev) => prev + deltaSec);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)]">
        <a
          href="#main-workbench"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-[var(--radius-pill)] focus:border focus:border-[var(--color-focus)] focus:bg-[var(--color-paper-2)] focus:px-3 focus:py-1.5 focus:text-xs"
        >
          Skip to workbench
        </a>

        <Header currentPath={currentPath} onNavigate={navigate} />

        {currentPath === '/article' ? (
          <main id="main-workbench" key="article" className="emil-enter">
            <ArticlePage onNavigateHome={() => navigate('/')} />
          </main>
        ) : (
          <main
            id="main-workbench"
            key="workbench"
            className="emil-enter mx-auto grid max-w-[1320px] gap-4 px-4 py-5 sm:px-8 lg:grid-cols-[400px_minmax(0,1fr)] lg:items-start"
          >
            <ChronometerPane
              config={config}
              trace={trace}
              adjacentCodes={adjacentCodes}
              secretError={secretError}
              isFrozen={isFrozen}
              timeOffsetSec={timeOffsetSec}
              onUpdateConfig={(patch) => setConfig((prev) => ({ ...prev, ...patch }))}
              onRegenerateSecret={() =>
                setConfig((prev) => ({ ...prev, secret: generateRandomSecret(20) }))
              }
              onToggleFreeze={handleToggleFreeze}
              onAdjustOffset={handleAdjustOffset}
            />

            <div className="flex min-w-0 flex-col gap-4">
              <CaliberTracePane config={config} trace={trace} />
              <VerifierPane heroSecret={config.secret} />
              <FaqPane />
            </div>
          </main>
        )}

        <footer className="border-t border-[var(--color-rule)] py-4 text-xs text-[var(--color-muted)]">
          <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 px-4 sm:px-8">
            <span>RFC 6238 and RFC 4226 Web Crypto implementation</span>
            <div className="flex items-center gap-4">
              <span>Client-side only; secrets never leave your browser</span>
              <a
                href="/llms.txt"
                className="underline decoration-[var(--color-rule-2)] underline-offset-4 transition-colors hover:text-[var(--color-ink)]"
              >
                llms.txt
              </a>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default App;
