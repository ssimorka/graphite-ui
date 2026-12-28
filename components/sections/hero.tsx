'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { GenerativeArt, type ArtSettings } from '@/components/generative-art'
import { nextSurpriseHex } from '@/components/color-picker'
import { KitIcon } from '@/components/kit-icon'
import { Button } from '@/components/ui/button'
import { Menu } from '@/components/ui/menu'
import { useTheme, COVER_SOURCE_HEX } from '@/components/theme-provider'
import { makeRamps } from '@/lib/color.js'
import styles from './hero.module.scss'

// One tap from the headline to its proof. The first is the site's own source.
// Reds are left out: a red source sits on the danger hue, so the first theme a
// visitor made would lose the difference between the two.
const PICKS = [
  { hex: COVER_SOURCE_HEX.toLowerCase(), name: 'Violet' },
  { hex: '#0f62fe', name: 'Blue' },
  { hex: '#005d5d', name: 'Teal' },
  { hex: '#198038', name: 'Green' },
  { hex: '#b28600', name: 'Gold' },
  { hex: '#d12771', name: 'Pink' },
]

// The scales the pick makes, as four thin lines under it. The status scales
// are pinned to their own hues, so they would prove nothing here.
const SCALES = ['accent', 'secondary', 'neutral', 'neutralVariant'] as const

// Big tiles, so their shapes survive the glass that covers most of them.
const ART: ArtSettings = { intensity: 67, mix: 'balanced', grid: 'large' }

// When the menu opens itself, once the page has settled.
const OPEN_AFTER = 900

/**
 * The home hero: one pane of glass nearly the width of the screen, over art drawn
 * from the visitor's color, with the art left showing all the way round it. The
 * headline and the controls that prove it share the pane. The menu is the
 * governed Menu, and changes this site's theme.
 */
export function Hero() {
  const { sourceHex, setSourceHex, theme, setTheme } = useTheme()
  const router = useRouter()
  const source = (sourceHex || COVER_SOURCE_HEX).toLowerCase()
  const ramps = makeRamps(source)

  // The menu opens itself once, where there is room for it beside the headline.
  // Called bare, as code should, so it takes no focus (menu.tsx).
  const openMenu = useRef<{ open: boolean; toggle: () => void } | null>(null)
  useEffect(() => {
    if (!matchMedia('(min-width: 1056px)').matches) return
    const t = setTimeout(() => {
      if (window.scrollY > 200) return
      if (openMenu.current && !openMenu.current.open) openMenu.current.toggle()
    }, OPEN_AFTER)
    return () => clearTimeout(t)
  }, [])

  // The light on the pane follows the pointer, and drifts home when it leaves.
  // The pane's own light is fixed overhead everywhere else (glass.md).
  const pane = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = pane.current
    const hero = el?.parentElement
    if (!el || !hero) return
    if (!matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
    const home = { x: 0.5, y: 0.05, on: 0 }
    const now = { ...home }
    let to = home
    let frame = 0
    let last = 0
    const step = (t: number) => {
      let moving = false
      // Eased by time, not by frame, so it feels the same on any screen.
      const ease = 1 - Math.exp(-Math.min(t - last, 100) / 110)
      last = t
      for (const k of ['x', 'y', 'on'] as const) {
        const d = to[k] - now[k]
        now[k] += d * ease
        if (Math.abs(d) > 0.001) moving = true
      }
      const { width, height } = el.getBoundingClientRect()
      const set = (k: string, v: string) => el.style.setProperty(k, v)
      set('--light-x', `${now.x * width}px`)
      set('--light-y', `${now.y * height}px`)
      // How far the highlight has moved from where the recipe puts it. It
      // stops 40% down, clear of the glow over the foot.
      set('--shift-x', `${(now.x - home.x) * width}px`)
      set('--shift-y', `${(Math.min(now.y, 0.4) - home.y) * height}px`)
      set('--light-on', now.on.toFixed(3))
      frame = moving ? requestAnimationFrame(step) : 0
    }
    const go = (next: typeof home) => {
      to = next
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(step)
    }
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const at = (v: number) => Math.min(1, Math.max(0, v))
      go({ x: at((e.clientX - r.left) / r.width), y: at((e.clientY - r.top) / r.height), on: 1 })
    }
    const leave = () => go(home)
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerleave', leave)
    return () => {
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', leave)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.art} aria-hidden="true">
        <GenerativeArt settings={ART} />
      </div>
      <div className={styles.pane} ref={pane}>
        <div className={styles.light} aria-hidden="true" />
        <div className={styles.lead}>
          <a className={styles.news} href="/docs/foundations/glass">
            <KitIcon name="gem" size={16} />
            New: glass, made from your color
            <KitIcon name="arrow-small-right" size={16} />
          </a>
          <h1 className={styles.title} id="hero-title">
            One color. <br />A whole theme.
          </h1>
          <p className={styles.subtitle}>
            Pick a color. Graphite builds the scales, roles and both themes, checking contrast as it goes.
          </p>
          <div className={styles.ctas}>
            <Button variant="primary" size="lg" asChild>
              <a href="/docs#use-today">
                Get started
                <KitIcon name="arrow-right" />
              </a>
            </Button>
            <Button variant="ghost" size="lg" asChild>
              <a href="/gallery" className={styles.quiet}>
                Browse components
                <KitIcon name="layout-fluid" />
              </a>
            </Button>
          </div>
        </div>

        <div className={styles.controls}>
          <div className={styles.picks} role="group" aria-label="Pick a color">
            {PICKS.map((p) => (
              <button
                key={p.hex}
                type="button"
                className={styles.pick}
                style={{ background: p.hex }}
                aria-label={p.name}
                aria-pressed={source === p.hex}
                onClick={() => setSourceHex(p.hex)}
              />
            ))}
          </div>
          <div className={styles.scales} aria-hidden="true">
            {SCALES.map((name) => (
              <div key={name} className={styles.scale}>
                {ramps[name].stops.map((stop) => (
                  <span key={stop.hex} style={{ background: stop.hex }} />
                ))}
              </div>
            ))}
          </div>
          <div className={styles.menu}>
            <Menu
              joined
              size="lg"
              trigger={(props) => (
                <Button
                  variant="ghost"
                  size="lg"
                  className={styles.trigger}
                  {...props}
                  ref={(el) => {
                    openMenu.current = el ? { open: props['aria-expanded'], toggle: props.onClick } : null
                  }}
                >
                  Change the theme
                  <KitIcon name="angle-small-down" />
                </Button>
              )}
              items={[
                { label: 'Light', selected: theme === 'light', onSelect: () => setTheme('light') },
                { label: 'Dark', selected: theme === 'dark', onSelect: () => setTheme('dark') },
                { kind: 'separator' },
                { label: 'Surprise me', onSelect: () => setSourceHex(nextSurpriseHex()) },
                { label: 'Finish it in Create', onSelect: () => router.push('/create') },
              ]}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
