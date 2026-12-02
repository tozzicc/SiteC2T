import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { applyTheme, getInitialTheme, getStoredTheme, getSystemTheme, saveTheme, type Theme } from './theme'
import { ThemeContext, type ThemeContextValue } from './ThemeContext'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme)
  const [hasManualPreference, setHasManualPreference] = useState(() => getStoredTheme() !== null)
  useEffect(() => { applyTheme(theme) }, [theme])
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: light)')
    const handleSystemTheme = () => { if (!hasManualPreference) setThemeState(getSystemTheme()) }
    media.addEventListener?.('change', handleSystemTheme)
    return () => media.removeEventListener?.('change', handleSystemTheme)
  }, [hasManualPreference])
  const value = useMemo<ThemeContextValue>(() => ({
    theme,
    setTheme: (nextTheme) => { setHasManualPreference(true); setThemeState(nextTheme); saveTheme(nextTheme) },
    toggleTheme: () => { const nextTheme = theme === 'dark' ? 'light' : 'dark'; setHasManualPreference(true); setThemeState(nextTheme); saveTheme(nextTheme) },
  }), [theme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
