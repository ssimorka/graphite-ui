'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { GenerativeArt, type ArtSettings } from '@/components/generative-art'
import { nextSurpriseHex } from '@/components/color-picker'
import { KitIcon } from '@/components/kit-icon'
import { Button } from '@/components/ui/button'
import { Menu } from '@/components/ui/menu'
import { Toast } from '@/components/ui/toast'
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

// Quieter than Create's: big tiles and softer color, so the art is a place for
// the interface to float rather than the thing you look at.
const ART: ArtSettings = { intensity: 50, mix: 'gray', grid: 'large' }

// When the menu opens itself, once the page has settled.
const OPEN_AFTER = 900

/**
 * The home hero: Graphite's own interface, floating on glass over art drawn
 * from the visitor's color. Nothing here is a picture. The menu is the governed
 * Menu and changes this site's theme; the toast is the governed Toast and
 * reports the contrast check that change just ran.
 */
export function Hero() {
  const { sourceHex, setSourceHex, theme, setTheme, level, lightBundle, darkBundle } = useTheme()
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

  // The toast answers a change, so it waits for one.
  const [change, setChange] = useState<{ n: number; title: string } | null>(null)
  const say = (title: string) => setChange((c) => ({ n: (c?.n ?? 0) + 1, title }))
  const pick = (hex: string, title: string) => {
    setSourceHex(hex)
    say(title)
  }
  const pairs = [lightBundle, darkBundle].flatMap((b) => (b ? Object.values(b.contrast) : []))
  const failing = pairs.filter((p) => !p.passes).length

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.art} aria-hidden="true">
        <GenerativeArt settings={ART} />
      </div>
      <div className={styles.inner}>
        <div className={styles.pane}>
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
          <div className={styles.picks} role="group" aria-label="Pick a color">
            {PICKS.map((p) => (
              <button
                key={p.hex}
                type="button"
                className={styles.pick}
                style={{ background: p.hex }}
                aria-label={p.name}
                aria-pressed={source === p.hex}
                onClick={() => pick(p.hex, `${p.name} theme built`)}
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

        <div className={styles.stage}>
          <div className={styles.menu}>
            <Menu
              flush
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
                { label: 'Light', selected: theme === 'light', onSelect: () => { setTheme('light'); say('Light theme on') } },
                { label: 'Dark', selected: theme === 'dark', onSelect: () => { setTheme('dark'); say('Dark theme on') } },
                { kind: 'separator' },
                { label: 'Surprise me', onSelect: () => pick(nextSurpriseHex(), 'New theme built') },
                { label: 'Finish it in Create', onSelect: () => router.push('/create') },
              ]}
            />
          </div>
          <div className={styles.toast} role="status">
            {change ? (
              <Toast
                key={change.n}
                variant={failing ? 'warning' : 'success'}
                title={change.title}
                body={
                  failing
                    ? `${failing} of ${pairs.length} color pairs are below ${level}.`
                    : `All ${pairs.length} color pairs pass ${level}.`
                }
                onClose={() => setChange(null)}
              />
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
