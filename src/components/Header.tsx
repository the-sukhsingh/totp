interface HeaderProps {
  counter: number | null;
}

export function Header({ counter }: HeaderProps) {
  return (
    <header className="sticky top-0 z-[var(--z-sticky-nav)] border-b border-[var(--color-rule)] bg-[var(--color-paper)]/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-8 md:grid md:grid-cols-[1fr_auto_1fr]">
        {/* Brand mark */}
        <div className="flex items-center gap-2.5">
          <a
            href="#top"
            className="group inline-flex items-center gap-2.5 text-[var(--color-ink)] no-underline"
          >
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-pill)] border border-[var(--color-rule-2)] bg-[var(--color-btn-secondary)] shadow-[var(--shadow-btn-secondary)] transition-transform duration-[120ms] ease-out group-active:scale-95"
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none">
                <circle
                  cx="10"
                  cy="10"
                  r="6.5"
                  stroke="var(--color-rule-2)"
                  strokeWidth="1.5"
                />
                <path
                  d="M10 3.5A6.5 6.5 0 0 1 16.5 10"
                  stroke="var(--color-cool)"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
                <circle cx="10" cy="10" r="1.5" fill="var(--color-ink)" />
              </svg>
            </span>
            <span className="text-[15px] font-medium tracking-[-0.02em] text-[var(--color-ink)]">
              TOTP Lab
            </span>
          </a>
        </div>

        {/* Center section jump links */}
        <nav
          aria-label="Workbench sections"
          className="flex items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-0.5 text-xs font-medium text-[var(--color-muted)]"
        >
          <a
            href="#chronometer"
            className="rounded-[var(--radius-pill)] px-2.5 py-1 no-underline transition-colors hover:bg-[var(--color-well)] hover:text-[var(--color-ink)] sm:px-3"
          >
            <span className="sm:hidden">Dial</span>
            <span className="hidden sm:inline">Chronometer</span>
          </a>
          <a
            href="#caliber-trace"
            className="rounded-[var(--radius-pill)] px-2.5 py-1 no-underline transition-colors hover:bg-[var(--color-well)] hover:text-[var(--color-ink)] sm:px-3"
          >
            <span className="sm:hidden">Trace</span>
            <span className="hidden sm:inline">How it works</span>
          </a>
          <a
            href="#verifier"
            className="rounded-[var(--radius-pill)] px-2.5 py-1 no-underline transition-colors hover:bg-[var(--color-well)] hover:text-[var(--color-ink)] sm:px-3"
          >
            <span className="sm:hidden">Verify</span>
            <span className="hidden sm:inline">2FA verifier</span>
          </a>
        </nav>

        {/* Right live counter readout */}
        <div className="hidden justify-end md:flex">
          <div
            className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-2.5 py-1 text-xs"
            aria-live="off"
          >
            <span className="text-[var(--color-muted)]">Counter</span>
            <span className="measured font-medium text-[var(--color-cool)]">
              {counter !== null ? counter : '--'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
