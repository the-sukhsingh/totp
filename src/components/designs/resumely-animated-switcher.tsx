import React, { useId } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

export interface SwitcherItem<T extends string = string> {
  value: T;
  label: React.ReactNode;
  icon?: React.ComponentType<{ className?: string; size?: number }>;
  href?: string;
  disabled?: boolean;
  title?: string;
  badge?: React.ReactNode;
}

export interface AnimatedSwitcherProps<T extends string = string> {
  items: SwitcherItem<T>[];
  value: T;
  onChange?: (value: T) => void;
  layoutId?: string;
  className?: string;
  itemClassName?: string;
  size?: 'sm' | 'default' | 'lg';
  fullWidth?: boolean;
}

export default function AnimatedSwitcher<T extends string = string>({
  items,
  value,
  onChange,
  layoutId,
  className,
  itemClassName,
  size = 'default',
  fullWidth = false,
}: AnimatedSwitcherProps<T>) {
  const autoId = useId();
  const activeLayoutId = layoutId ?? `switcher-bar-${autoId}`;
  const isNavigation = items.every((item) => Boolean(item.href));

  const sizeClasses = {
    sm: 'px-2.5 py-1.5 text-xs gap-1',
    default: 'px-3.5 py-2 text-xs gap-1.5',
    lg: 'px-4 py-2.5 text-sm gap-2',
  }[size];

  const iconSizes = {
    sm: 12,
    default: 14,
    lg: 16,
  }[size];

  return (
    <div
      className={cn(
        'inline-flex items-center divide-x divide-[var(--color-rule)] overflow-hidden rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-well)]',
        fullWidth && 'flex w-full',
        className,
      )}
      role={isNavigation ? undefined : 'tablist'}
    >
      {items.map((item) => {
        const isActive = value === item.value;
        const Icon = item.icon;

        const sharedClassName = cn(
          'relative flex items-center font-medium transition-colors cursor-pointer select-none whitespace-nowrap',
          sizeClasses,
          fullWidth ? 'flex-1 justify-center' : 'justify-center',
          isActive
            ? 'bg-[var(--color-paper-2)] text-[var(--color-ink)]'
            : 'text-[var(--color-muted)] hover:bg-[var(--color-paper-3)] hover:text-[var(--color-ink-2)]',
          item.disabled && 'opacity-45 cursor-not-allowed pointer-events-none',
          itemClassName,
        );

        const content = (
          <>
            <span className="flex min-w-0 items-center justify-center gap-1.5">
              {Icon && <Icon size={iconSizes} className="shrink-0" />}
              <span className="truncate">{item.label}</span>
              {item.badge}
            </span>
            {isActive && (
              <motion.span
                layoutId={activeLayoutId}
                aria-hidden="true"
                className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--color-cool)]"
                transition={{ type: 'spring', stiffness: 520, damping: 40 }}
              />
            )}
          </>
        );

        if (item.href) {
          return (
            <a
              key={item.value}
              href={item.href}
              title={item.title}
              aria-current={isActive ? 'page' : undefined}
              className={sharedClassName}
            >
              {content}
            </a>
          );
        }

        return (
          <button
            key={item.value}
            type="button"
            title={item.title}
            role="tab"
            aria-selected={isActive}
            disabled={item.disabled}
            onClick={() => !item.disabled && onChange?.(item.value)}
            className={sharedClassName}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}
