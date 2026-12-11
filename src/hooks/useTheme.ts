import { useCallback, useEffect, useState } from 'react'
import { readStored, writeStored } from '../lib/storage'

export const THEMES = [
  { id: 'classic', label: 'Classic', note: 'Ivory parchment, ink and gold leaf', dark: false },
  { id: 'onyx', label: 'Onyx', note: 'Classic after dark: black lacquer and champagne gold', dark: true },
  { id: 'light', label: 'Daylight', note: 'Cloud white, graphite and honey', dark: false },
  { id: 'dark', label: 'Noir', note: 'Deep graphite and sunshine yellow', dark: true },
  { id: 'terminal', label: 'Terminal', note: 'Phosphor green on black', dark: true },
  { id: 'mughal', label: 'Mughal', note: 'Emerald and gold, from Lahore', dark: true },
  { id: 'volt', label: 'Volt', note: 'Near-black, dot grid and electric lime', dark: true },
  { id: 'synthwave', label: 'Synthwave', note: 'Neon magenta and cyan over a midnight grid', dark: true },
  { id: 'ajrak', label: 'Ajrak', note: 'Sindhi block print: madder red and indigo on cotton', dark: false },
] as const

export type Theme = (typeof THEMES)[number]['id']

const isTheme = (v: string | null): v is Theme => THEMES.some((t) => t.id === v)

/** Dark themes get the dark product screenshots. */
export const isDarkTheme = (id: Theme) => THEMES.find((t) => t.id === id)?.dark ?? false

function systemTheme(): Theme {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

type ViewTransitionDoc = Document & { startViewTransition?: (cb: () => void) => unknown }

/** Named theme layered over the OS light/dark preference, remembered per browser. */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme | null>(() => {
    // A shared link can preset the theme with ?theme=terminal without overwriting the visitor's saved choice.
    const fromUrl = new URLSearchParams(window.location.search).get('theme')
    if (isTheme(fromUrl)) return fromUrl
    const saved = readStored('theme')
    // First visit: open on the Classic cover rather than following the OS.
    return isTheme(saved) ? saved : 'classic'
  })

  useEffect(() => {
    if (theme) document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  /** Switches theme; when the browser supports view transitions the new theme grows out of `origin` as a circle. */
  const setTheme = useCallback((next: Theme, origin?: { x: number; y: number }) => {
    const root = document.documentElement
    const apply = () => {
      root.setAttribute('data-theme', next)
      setThemeState(next)
    }
    writeStored('theme', next)
    const doc = document as ViewTransitionDoc
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (!doc.startViewTransition || calm) return apply()
    root.style.setProperty('--vt-x', `${origin?.x ?? window.innerWidth - 40}px`)
    root.style.setProperty('--vt-y', `${origin?.y ?? 30}px`)
    doc.startViewTransition(apply)
  }, [])

  const cycle = useCallback(
    (origin?: { x: number; y: number }) => {
      const current = theme ?? systemTheme()
      const i = THEMES.findIndex((t) => t.id === current)
      setTheme(THEMES[(i + 1) % THEMES.length].id, origin)
    },
    [theme, setTheme],
  )

  return { theme: theme ?? systemTheme(), setTheme, cycle }
}
