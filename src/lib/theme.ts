// Theme preference: 'system' (default), 'light' or 'dark'. Stored apart from progress so the
// inline head script can read it before first paint without parsing the progress blob.

export const THEME_KEY = 'dmv-prep:theme';
export type ThemePref = 'system' | 'light' | 'dark';

const media = () => window.matchMedia('(prefers-color-scheme: dark)');

export function getThemePref(): ThemePref {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
}

export function effectiveTheme(pref: ThemePref = getThemePref()): 'light' | 'dark' {
  if (pref === 'system') return media().matches ? 'dark' : 'light';
  return pref;
}

export function applyTheme(pref: ThemePref = getThemePref()): void {
  const theme = effectiveTheme(pref);
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]:not([media])');
  if (meta) meta.content = theme === 'dark' ? '#16181d' : '#f7f8fa';
  document.dispatchEvent(new CustomEvent('themechange', { detail: { pref, theme } }));
}

export function setThemePref(pref: ThemePref): void {
  try {
    if (pref === 'system') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, pref);
  } catch {
    // ignore, the choice then only lasts for this page
  }
  applyTheme(pref);
}

let watching = false;
export function watchSystemTheme(): void {
  if (watching) return;
  watching = true;
  media().addEventListener('change', () => {
    if (getThemePref() === 'system') applyTheme('system');
  });
}
