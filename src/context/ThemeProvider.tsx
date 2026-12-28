import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { applyTheme, getStoredTheme, saveTheme, type Theme } from './theme'
import { ThemeContext, type ThemeContextValue } from './ThemeContext'

/** Preserva a identidade escura do C2T por padrão; a escolha explícita do visitante prevalece. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => getStoredTheme() ?? 'dark')
  useEffect(() => { applyTheme(theme) }, [theme])

  const value = useMemo<ThemeContextValue>(() => ({
    theme,
    setTheme: (nextTheme: Theme) => { setTheme(nextTheme); saveTheme(nextTheme) },
    toggleTheme: () => setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark'
      saveTheme(next)
      return next
    }),
  }), [theme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
