'use client'

import { Grid, Column } from '@carbon/react'
import { KitIcon } from '@/components/kit-icon'
import { Button } from '@/components/ui/button'
import { RampRow, Toast, useCopy } from '@/components/token-panels'
import { useTheme, COVER_SOURCE_HEX } from '@/components/theme-provider'
import { makeRamps } from '@/lib/color.js'
import styles from './hero.module.scss'

// The four ramps the source strip shows. The engine emits eight; the four
// status ramps are pinned to their status hue rather than derived from the
// source, so they prove nothing about the input and would pad the strip to
// twice its height. The carousel below carries the full set.
const STRIP_RAMPS = ['accent', 'secondary', 'neutral', 'neutralVariant'] as const

/** The four source-derived ramps, straight after the hero that picks the color. */
export function SourceStrip() {
  const { copiedKey, toast, copy } = useCopy()
  const { sourceHex } = useTheme()
  const ramps = makeRamps(sourceHex || COVER_SOURCE_HEX)
  return (
    <section className={styles.strip} aria-label="The color scales your color makes">
      {/* The source strip is the hero's product shot: the four source-derived
          ramps, always visible rather than behind a switcher, so the claim in
          the subtitle is answered on the same screen that makes it. */}
      <Grid>
        {/* Full content width, not a 12-of-16 span: the kit centres a 1000px
            strip inside the 1120px column, and a span narrowed it to about
            928 — which pulled the ten stops down from the kit's 88px to 79.
            The strip max-width does the centring instead. */}
        <Column sm={4} md={8} lg={16}>
          <div className="hero__source-strip">
            <div className="ramp-stack">
              {STRIP_RAMPS.map((name) => (
                <RampRow
                  key={name}
                  name={name}
                  ramp={ramps[name]}
                  copiedKey={copiedKey}
                  onCopy={copy}
                />
              ))}
            </div>
            {/* The strip's footer, as on the header panels: the hint, then
                the filled action in the corner, which takes the visitor from
                looking at their ramps to building with them. */}
            <div className="hero__strip-footer">
              <p className="ramp-stack__hint">
                Four of the eight ramps; the status ramps are danger, warning,
                success and info. Select a swatch to copy its hex. The outlined
                stop is your source color.
              </p>
              <Button asChild variant="primary" size="lg" className="hero__strip-cta">
                <a href="/create">
                  Create a theme
                  <KitIcon name="arrow-small-right" />
                </a>
              </Button>
            </div>
          </div>
        </Column>
      </Grid>

      <Toast message={toast} />
    </section>
  )
}
