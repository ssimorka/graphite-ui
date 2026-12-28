'use client'

import { GenerativeArt } from '@/components/generative-art'
import { KitIcon } from '@/components/kit-icon'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/components/theme-provider'
import styles from './hero.module.scss'

// One tap from the headline to its proof. The first is the site's own source.
// Reds are left out: a red source sits on the danger hue, so the first theme a
// visitor made would lose the difference between the two.
const PICKS = [
  { hex: '#5e44aa', name: 'Violet' },
  { hex: '#0f62fe', name: 'Blue' },
  { hex: '#005d5d', name: 'Teal' },
  { hex: '#198038', name: 'Green' },
  { hex: '#b28600', name: 'Gold' },
  { hex: '#d12771', name: 'Pink' },
]

/**
 * The glass release's hero: the visitor's color, as generative art, behind a
 * pane of Graphite's own glass. Picking a color deals the art again and retints
 * the pane, so the headline is shown rather than claimed.
 *
 * It runs up under the site header, which is glass here from the start.
 */
export function Hero() {
  const { sourceHex, setSourceHex } = useTheme()
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.art} aria-hidden="true">
        <GenerativeArt />
      </div>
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
              aria-pressed={sourceHex.toLowerCase() === p.hex}
              onClick={() => setSourceHex(p.hex)}
            />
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
    </section>
  )
}
