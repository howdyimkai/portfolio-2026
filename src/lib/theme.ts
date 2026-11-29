// Light and dark (2026-11-28). The site follows the visitor's device until they use the toggle.
// A choice that matches the device is forgotten, so switching back returns to following it.
// themeScript.ts sets it in <head> before first paint, so the wrong theme never flashes.
import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

const KEY = 'theme'
const QUERY = '(prefers-color-scheme: dark)'
// The phone's status bar takes the paper color (--color-page in each theme).
const PAGE: Record<Theme, string> = { light: '#F2EBE1', dark: '#1C1914' }


const device = (): Theme => (matchMedia(QUERY).matches ? 'dark' : 'light')
const current = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
function saved() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null // storage blocked: the choice just lasts for this visit
  }
}

const listeners = new Set<() => void>()
function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', PAGE[theme]))
  listeners.forEach((l) => l())
}

export function setTheme(theme: Theme) {
  try {
    if (theme === device()) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, theme)
  } catch {
    // storage blocked
  }
  apply(theme)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const query = matchMedia(QUERY)
  const follow = () => {
    if (!saved()) apply(device())
  }
  query.addEventListener('change', follow)
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', PAGE[current()]))
  return () => {
    listeners.delete(listener)
    query.removeEventListener('change', follow)
  }
}

export const useTheme = () => useSyncExternalStore<Theme>(subscribe, current, () => 'light')
