export const THEME_STORAGE_KEY = 'c2t:theme'
export const THEMES = ['light', 'dark'] as const
export type Theme = (typeof THEMES)[number]

export function isTheme(value: unknown): value is Theme { return value === 'light' || value === 'dark' }
export function getSystemTheme(): Theme { return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark' }
export function getStoredTheme(): Theme | null {
  try { const value = window.localStorage.getItem(THEME_STORAGE_KEY); return isTheme(value) ? value : null } catch { return null }
}
export function getInitialTheme(): Theme { return getStoredTheme() ?? getSystemTheme() }
export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (themeColor) themeColor.content = theme === 'light' ? '#f6f9fc' : '#070b13'
}
export function saveTheme(theme: Theme) { try { window.localStorage.setItem(THEME_STORAGE_KEY, theme) } catch { /* storage can be disabled */ } }
