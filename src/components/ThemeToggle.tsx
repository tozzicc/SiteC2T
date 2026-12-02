import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../context/useTheme'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const nextTheme = theme === 'dark' ? 'light' : 'dark'
  return <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={`Ativar tema ${nextTheme === 'light' ? 'claro' : 'escuro'}`} aria-pressed={theme === 'light'} title={`Tema ${theme === 'light' ? 'claro' : 'escuro'} · alternar`}>
    {theme === 'dark' ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}<span className="sr-only">Alternar para tema {nextTheme === 'light' ? 'claro' : 'escuro'}</span>
  </button>
}
