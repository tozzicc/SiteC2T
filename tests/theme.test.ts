import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { applyTheme, getInitialTheme, getStoredTheme, getSystemTheme, saveTheme } from '../src/context/theme.ts'

function installBrowser({ stored = null, systemLight = false, storageThrows = false } = {}) {
  const storage = new Map<string, string>()
  if (stored !== null) storage.set('c2t:theme', stored)
  const meta = { content: '' }
  const root = { dataset: {} as Record<string, string>, style: { colorScheme: '' } }
  Object.assign(globalThis, {
    window: {
      localStorage: { getItem: (key: string) => storageThrows ? (() => { throw new Error('blocked') })() : storage.get(key) ?? null, setItem: (key: string, value: string) => { if (storageThrows) throw new Error('blocked'); storage.set(key, value) } },
      matchMedia: () => ({ matches: systemLight }),
    },
    document: { documentElement: root, querySelector: () => meta },
  })
  return { storage, meta, root }
}

test('uses valid saved theme and persists manual changes', () => {
  const browser = installBrowser({ stored: 'light', systemLight: false })
  assert.equal(getInitialTheme(), 'light')
  saveTheme('dark')
  assert.equal(browser.storage.get('c2t:theme'), 'dark')
})

test('falls back safely to system preference and ignores invalid values', () => {
  installBrowser({ stored: 'invalid', systemLight: true })
  assert.equal(getStoredTheme(), null)
  assert.equal(getSystemTheme(), 'light')
  assert.equal(getInitialTheme(), 'light')
})

test('applies data-theme, color-scheme and theme-color', () => {
  const browser = installBrowser()
  applyTheme('light')
  assert.equal(browser.root.dataset.theme, 'light')
  assert.equal(browser.root.style.colorScheme, 'light')
  assert.equal(browser.meta.content, '#f6f9fc')
})

test('does not throw when localStorage is unavailable', () => {
  installBrowser({ storageThrows: true, systemLight: false })
  assert.equal(getStoredTheme(), null)
  assert.doesNotThrow(() => saveTheme('dark'))
})

test('restores theme toggle without changing the dark default', () => {
  const provider = readFileSync(new URL('../src/context/ThemeProvider.tsx', import.meta.url), 'utf8')
  const header = readFileSync(new URL('../src/components/Header.tsx', import.meta.url), 'utf8')
  assert.ok(provider.includes("getStoredTheme() ?? 'dark'"))
  assert.ok(provider.includes('saveTheme(next)'))
  assert.ok(header.includes('<ThemeToggle />'))
  assert.ok(header.includes('header-actions'))
})

test('light theme keeps the original dark-mode navigation and an unboxed logo', () => {
  const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8')
  const logo = readFileSync(new URL('../src/components/Logo.tsx', import.meta.url), 'utf8')
  assert.ok(logo.includes('logo-transparent.svg'))
  assert.ok(css.includes("html[data-theme='light'] .site-header .nav { background:transparent;"))
  assert.ok(css.includes("html[data-theme='light'] .agenda-product-copy h1"))
  assert.ok(css.includes("html[data-theme='light'] .agenda-purchase-card"))
  assert.ok(css.includes('C2T — light mode editorial refinado'))
})
