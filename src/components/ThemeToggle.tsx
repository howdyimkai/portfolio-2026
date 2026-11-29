'use client'

// Switches light and dark (src/lib/theme.ts). A sun in light, a moon in dark: it shows the theme
// you're on, like the sound chip does. Left of the wordmark to balance the shelf's two chips
// (Kai, 2026-11-28); in the phone bar it sits with the sound button.
import { setTheme, useTheme } from '@/lib/theme'

export default function ThemeToggle({ className = '' }: { className?: string }) {
  const dark = useTheme() === 'dark'
  return (
    <button type="button" className={className} aria-pressed={dark} aria-label="Dark theme" title={dark ? 'Dark theme' : 'Light theme'} onClick={() => setTheme(dark ? 'light' : 'dark')}>
      <svg viewBox="0 0 24 24" aria-hidden="true" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {dark ? (
          <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
          </>
        )}
      </svg>
    </button>
  )
}
