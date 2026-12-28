import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const BASE_PREFIX = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

export function routeHref(route: '/' | '/article'): string {
  if (route === '/') {
    return BASE_PREFIX ? `${BASE_PREFIX}/` : '/';
  }
  return `${BASE_PREFIX}/article`;
}

export function normalizeAppPath(pathname: string): '/' | '/article' {
  let clean = pathname;
  if (BASE_PREFIX && clean.startsWith(BASE_PREFIX)) {
    clean = clean.slice(BASE_PREFIX.length) || '/';
  }
  return clean.replace(/\/+$/, '') === '/article' ? '/article' : '/';
}

export function assetHref(path: string): string {
  const normalized = path.replace(/^\/+/, '');
  return `${BASE_PREFIX}/${normalized}`;
}
