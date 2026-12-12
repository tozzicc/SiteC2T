import { useEffect, type ReactNode } from 'react'
import { ThemeContext } from './ThemeContext'
import { applyTheme } from './theme'

/** Identidade visual original C2T: um tema institucional fixo, sem alternância. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => { applyTheme('dark') }, [])
  return <ThemeContext.Provider value={{ theme: 'dark', setTheme: () => {}, toggleTheme: () => {} }}>{children}</ThemeContext.Provider>
}
