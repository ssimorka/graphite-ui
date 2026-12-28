'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Grid, Column } from '@carbon/react'
import { Behind, GlassStates, LAYERS, MovablePane } from '@/app/docs/foundations/glass/demos'
import { KitIcon } from '@/components/kit-icon'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import styles from './glass-story.module.scss'

// The order it is built in: what the page behind does first, then the body,
// then the light on it, and the ripple last because it is the surprise.
const ORDER = ['blur', 'tint', 'light', 'rim', 'foot', 'bend']
const STEPS = ORDER.map((id) => LAYERS.find((l) => l.id === id)!)
// One layer a beat. Slow enough to see each one land.
const BEAT = 700

/** The home page's glass section: build the pane, then see where it floats. */
export function GlassStory() {
  const [built, setBuilt] = useState(STEPS.length)
  const stage = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  const stop = () => clearInterval(timer.current)

  // It builds itself once, the first time it is seen. Not under reduced motion,
  // where it is simply there, and never again after the visitor takes over.
  useEffect(() => {
    const el = stage.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        setBuilt(0)
        let n = 0
        timer.current = setInterval(() => {
          n += 1
          setBuilt(n)
          if (n >= STEPS.length) clearInterval(timer.current)
        }, BEAT)
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearInterval(timer.current)
    }
  }, [])

  const off = Object.assign({}, ...STEPS.slice(built).map((l) => l.off)) as CSSProperties
  const now = STEPS[built - 1]

  return (
    <section className={styles.section} id="glass" aria-labelledby="glass-title">
      <Grid>
        <Column sm={4} md={8} lg={16}>
          <div className={styles.heading}>
            <h2 className={styles.title} id="glass-title">
              Glass, made from your color
            </h2>
            <p className={styles.body}>
              Whatever floats in Graphite is a pane of old window glass. It bends the page behind it, takes
              its tint from your color, and keeps its words readable over anything.
            </p>
          </div>

          <div className={styles.build}>
            <div className={styles.stage} ref={stage} onPointerDown={stop}>
              <Behind kind="art" />
              <MovablePane style={off}>
                <p className={styles.paneTitle}>{now ? now.label : 'Nothing yet'}</p>
                <p className={styles.paneText}>
                  {now ? now.text : 'Only words on a page. Move the slider to start building.'}
                </p>
              </MovablePane>
            </div>
            <div className={styles.controls}>
              <Slider
                label="Build the glass"
                min={0}
                max={STEPS.length}
                step={1}
                value={built}
                showInputs={false}
                helpText={`${built} of ${STEPS.length} layers. Drag the pane too.`}
                onChange={(v: number) => {
                  stop()
                  setBuilt(v)
                }}
              />
              <Button variant="ghost" size="lg" asChild>
                <a href="/docs/foundations/glass">
                  See how it works
                  <KitIcon name="arrow-right" />
                </a>
              </Button>
            </div>
          </div>

          <GlassStates brief />
        </Column>
      </Grid>
    </section>
  )
}
