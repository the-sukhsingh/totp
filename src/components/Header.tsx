import { routeHref } from '../lib/utils';

interface HeaderProps {
  currentPath: '/' | '/article';
  onNavigate: (path: '/' | '/article') => void;
}

export function Header({ currentPath, onNavigate }: HeaderProps) {
  const isArticle = currentPath === '/article';

  return (
    <header className="sticky top-0 z-[var(--z-sticky-nav)] border-b border-[var(--color-rule)] bg-[var(--color-paper)]/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-8">
        {/* Brand mark */}
        <a
          href={routeHref('/')}
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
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

        {/* Right actions: Read article link + red dot link to sukhjitsingh.tech */}
        <div className="flex items-center gap-5">
          <a
            href={routeHref(isArticle ? '/' : '/article')}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(isArticle ? '/' : '/article');
            }}
            className="text-sm font-medium text-[var(--color-ink-2)] no-underline transition-colors hover:text-[var(--color-ink)]"
          >
            {isArticle ? 'Workbench' : 'Read article'}
          </a>

          <a
            href="https://sukhjitsingh.tech"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit sukhjitsingh.tech"
            title="sukhjitsingh.tech"
            className="header-dot-link inline-block size-5 shrink-0 rounded-full bg-red-500"
          />
        </div>
      </div>
    </header>
  );
}
