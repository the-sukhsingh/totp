interface HeaderProps {
  counter: number | null;
}

export function Header({ counter }: HeaderProps) {
  return (
    <header className="sticky top-0 z-[var(--z-sticky-nav)] border-b border-[var(--color-rule)] bg-[var(--color-paper)]">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-4 py-3 sm:px-8">
        <div className="flex items-center gap-4">
          <a
            href="#top"
            className="text-base font-medium tracking-[-0.02em] text-[var(--color-ink)] no-underline"
          >
            TOTP Lab
          </a>
          <span
            className="measured hidden border-l border-[var(--color-rule)] pl-4 text-xs text-[var(--color-cool)] md:inline-block"
            aria-live="off"
          >
            T = {counter !== null ? counter : '--'}
          </span>
        </div>

        <nav
          aria-label="Workbench sections"
          className="flex items-center gap-4 text-sm text-[var(--color-muted)] sm:gap-6"
        >
          <a
            href="#chronometer"
            className="no-underline transition-colors hover:text-[var(--color-ink)]"
          >
            <span className="sm:hidden">Dial</span>
            <span className="hidden sm:inline">Chronometer</span>
          </a>
          <a
            href="#caliber-trace"
            className="no-underline transition-colors hover:text-[var(--color-ink)]"
          >
            <span className="sm:hidden">Trace</span>
            <span className="hidden sm:inline">Pipeline trace</span>
          </a>
          <a
            href="#verifier"
            className="no-underline transition-colors hover:text-[var(--color-ink)]"
          >
            <span className="sm:hidden">Verify</span>
            <span className="hidden sm:inline">2FA verifier</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
