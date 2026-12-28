'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { GenerativeArt } from '@/components/generative-art'
import { KitIcon } from '@/components/kit-icon'
import { Button } from '@/components/ui/button'
import { RadioButtonGroup } from '@/components/ui/radio-button-group'
import { Toggle } from '@/components/ui/toggle'
import { useTheme } from '@/components/theme-provider'
import { buildGraphiteVars } from '@/lib/color.js'
import { InlineCode } from '../spacing/inline-code'
import type { GlassToken } from './read-glass'
import styles from './glass.module.scss'

// ---------------------------------------------------------------- backdrops

export type Backdrop = 'art' | 'text' | 'white' | 'black'

const BACKDROPS: { value: Backdrop; label: string }[] = [
  { value: 'art', label: 'Art' },
  { value: 'text', label: 'A page of text' },
  { value: 'white', label: 'White' },
  { value: 'black', label: 'Black' },
]

/** What sits behind the glass. Decoration, so hidden from assistive tech. */
export function Behind({ kind }: { kind: Backdrop }) {
  return (
    <div className={`${styles.behind} ${styles[kind]}`} aria-hidden="true">
      {kind === 'art' ? <GenerativeArt className={styles.art} /> : null}
      {kind === 'text' ? (
        <div className={styles.copy}>
          <p className={styles.copyTitle}>One color. A whole theme.</p>
          {Array.from({ length: 6 }, (_, i) => (
            <p key={i}>
              Pick a color. Graphite builds the scales, roles and both themes, checking contrast as it
              goes. Content sits on the page and stays solid. Only what floats over it is glass.
            </p>
          ))}
        </div>
      ) : null}
    </div>
  )
}

// ------------------------------------------------------------- the big pane

// Each layer, and the variables that switch it off. They are set on the pane
// itself, so this page takes the real recipe apart rather than drawing a copy.
const CLEAR = 'transparent'
export const LAYERS: { id: string; label: string; text: string; off: Record<string, string> }[] = [
  {
    id: 'bend',
    label: 'Bend',
    text: 'A slow ripple in the page behind, barely there at the top and strongest at the foot. Chrome and Edge draw it.',
    off: { '--graphite-glass-filter-bend': 'var(--graphite-glass-filter)' },
  },
  {
    id: 'blur',
    label: 'Blur and dimming',
    text: 'Words behind the pane turn to soft shapes, and the page is pulled toward the theme so text holds.',
    off: { '--graphite-glass-filter-bend': 'none', '--graphite-glass-filter': 'none' },
  },
  {
    id: 'tint',
    label: 'Tint',
    text: 'The body of the pane. It is denser at the foot and takes its cast from your source color.',
    off: {
      '--graphite-glass-tint-top': CLEAR,
      '--graphite-glass-tint-foot': CLEAR,
      '--graphite-glass-wash-top': CLEAR,
      '--graphite-glass-wash-foot': CLEAR,
    },
  },
  {
    id: 'light',
    label: 'Light',
    text: 'A highlight from overhead, and a glow pooled low down where the glass is thick.',
    off: { '--graphite-glass-spec': CLEAR, '--graphite-glass-glow': CLEAR },
  },
  {
    id: 'foot',
    label: 'Foot',
    text: 'A heavier bottom edge with a lit lip. It is what makes the pane read as a slab.',
    off: { '--graphite-glass-foot': CLEAR, '--graphite-glass-lip': CLEAR },
  },
  {
    id: 'rim',
    label: 'Rim and edge',
    text: 'A bright line along the top and a hairline all round, so the pane is findable over anything.',
    off: { '--graphite-glass-rim': CLEAR, '--graphite-glass-edge': CLEAR },
  },
]

const STEP = 24

// Where the pane is drawn inside its stage. Read from the boxes, not
// offsetLeft, which ignores the translate that centres it before its first move.
const spot = (el: HTMLElement) => {
  const stage = el.parentElement as HTMLElement
  const a = el.getBoundingClientRect()
  const b = stage.getBoundingClientRect()
  return { x: a.left - b.left - stage.clientLeft, y: a.top - b.top - stage.clientTop }
}

/** A pane you can move with a pointer or the arrow keys, kept inside its stage. */
export function MovablePane({ style, children }: { style?: CSSProperties; children: ReactNode }) {
  const pane = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState<{ x: number; y: number } | null>(null)
  const grab = useRef<{ dx: number; dy: number } | null>(null)

  const place = useCallback((x: number, y: number) => {
    const el = pane.current
    const stage = el?.parentElement
    if (!el || !stage) return
    setAt({
      x: Math.min(Math.max(0, x), stage.clientWidth - el.offsetWidth),
      y: Math.min(Math.max(0, y), stage.clientHeight - el.offsetHeight),
    })
  }, [])

  // Keep it on the stage when the stage shrinks.
  useEffect(() => {
    const el = pane.current
    const stage = el?.parentElement
    if (!el || !stage) return
    const ro = new ResizeObserver(() => {
      if (el.style.left) place(el.offsetLeft, el.offsetTop)
    })
    ro.observe(stage)
    return () => ro.disconnect()
  }, [place])

  const down = (e: PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    const { x, y } = spot(el)
    grab.current = { dx: e.clientX - x, dy: e.clientY - y }
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (grab.current) place(e.clientX - grab.current.dx, e.clientY - grab.current.dy)
  }
  const drop = () => {
    grab.current = null
  }
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (!by) return
    e.preventDefault()
    const { x, y } = spot(e.currentTarget)
    place(x + by[0] * STEP, y + by[1] * STEP)
  }

  return (
    <div
      ref={pane}
      className={`${styles.pane} ${styles.movable}`}
      style={{ ...style, ...(at ? { left: at.x, top: at.y, translate: 'none' } : null) }}
      tabIndex={0}
      role="group"
      aria-label="A pane of glass. Move it with the arrow keys."
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={drop}
      onPointerCancel={drop}
      onKeyDown={key}
    >
      {children}
    </div>
  )
}

export function GlassStage() {
  const [kind, setKind] = useState<Backdrop>('art')
  return (
    <div className={styles.demo}>
      <div className={styles.stage}>
        <Behind kind={kind} />
        <MovablePane>
          <p className={styles.paneTitle}>Drag me</p>
          <p className={styles.paneText}>
            Watch the page bend near my foot. Change the theme or the color in the header and I follow.
          </p>
        </MovablePane>
      </div>
      <RadioButtonGroup
        name="glass-backdrop"
        label="Behind the glass"
        orientation="horizontal"
        value={kind}
        options={BACKDROPS}
        onChange={(v) => setKind(v as Backdrop)}
      />
    </div>
  )
}

export function GlassLayers() {
  const [off, setOff] = useState<Record<string, boolean>>({})
  const style = Object.assign({}, ...LAYERS.filter((l) => off[l.id]).map((l) => l.off)) as CSSProperties
  const all = LAYERS.every((l) => !off[l.id])
  return (
    <div className={styles.layers}>
      <div className={styles.stage}>
        <Behind kind="art" />
        <MovablePane style={style}>
          <p className={styles.paneTitle}>Six layers</p>
          <p className={styles.paneText}>Switch one off to see what it was doing.</p>
        </MovablePane>
      </div>
      <div className={styles.layerList}>
        {LAYERS.map((l) => (
          <div key={l.id} className={styles.layer}>
            <Toggle
              size="sm"
              label={l.label}
              checked={!off[l.id]}
              onChange={(on) => setOff((o) => ({ ...o, [l.id]: !on }))}
            />
            <p className={styles.small}>{l.text}</p>
          </div>
        ))}
        <div>
          <Button variant="ghost" size="sm" disabled={all} onClick={() => setOff({})}>
            Put it back together
          </Button>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------- states and status

const ROWS = ['Rename', 'Duplicate', 'Move to', 'Share']

/** `brief` is the home page's: plain captions, and two toasts so the page keeps to a few panes. */
export function GlassStates({ brief = false }: { brief?: boolean }) {
  return (
    <div className={styles.pair}>
      <figure className={styles.figure}>
        <div className={`${styles.stage} ${styles.short}`}>
          <Behind kind="art" />
          <ul className={`${styles.reading} ${styles.centered}`}>
            {ROWS.map((r, i) => (
              <li key={r} className={i === 1 ? styles.rowHover : styles.row}>
                {r}
              </li>
            ))}
          </ul>
        </div>
        <figcaption className={styles.small}>
          {brief ? (
            'A menu is a slightly heavier pane, so the page goes quiet behind the words.'
          ) : (
            <>
              Hover is a wash of <code>on-surface</code> at 8%, shown on the second row. The list also adds
              the reading weight, a little more of the surface so the page quiets down behind it.
            </>
          )}
        </figcaption>
      </figure>
      <figure className={styles.figure}>
        <div className={`${styles.stage} ${styles.short}`}>
          <Behind kind="art" />
          <ul className={`${styles.statuses} ${styles.centered}`}>
            {(
              [
                ['success', 'Copied'],
                ['warning', 'Low contrast'],
                ['danger', 'Export failed'],
                ['info', 'New version'],
              ] as const
            )
              .filter(([status]) => !brief || status === 'success' || status === 'danger')
              .map(([status, title]) => (
              <li key={status} className={`${styles.status} ${styles[status]}`}>
                {title}
              </li>
            ))}
          </ul>
        </div>
        <figcaption className={styles.small}>
          {brief
            ? 'A toast takes the color of its news, and keeps a stripe so color is never the only signal.'
            : 'A status tints the glass and keeps its stripe. In a toast it keeps its icon too, so color is never the only signal.'}
        </figcaption>
      </figure>
    </div>
  )
}

// ------------------------------------------------------------------ contrast

// These two are pinned: light glass on white and dark glass on black, whatever
// theme the page is in. Each figure carries its own theme's variables, so it
// still follows the source color. Letting them switch showed dark glass on the
// white page and light glass on the black one, which is no one's real page.
const PINNED = [
  { theme: 'light', kind: 'white', title: 'Light glass', caption: 'Light glass on a white page.' },
  { theme: 'dark', kind: 'black', title: 'Dark glass', caption: 'Dark glass on a black page.' },
] as const

export function GlassContrast() {
  const { lightBundle, darkBundle, ramps } = useTheme()
  return (
    <div className={styles.pair}>
      {PINNED.map(({ theme, kind, title, caption }) => {
        const bundle = theme === 'light' ? lightBundle : darkBundle
        const vars = bundle && ramps ? buildGraphiteVars(bundle, bundle.states, ramps, theme) : {}
        return (
          <figure key={theme} className={styles.figure}>
            <div className={`${styles.stage} ${styles.short}`} data-theme={theme} style={vars as CSSProperties}>
              <Behind kind={kind} />
              <div className={`${styles.pane} ${styles.centered}`}>
                <p className={styles.paneTitle}>{title}</p>
                <p className={styles.paneText}>The same in both themes, so you can compare them.</p>
              </div>
            </div>
            <figcaption className={styles.small}>{caption}</figcaption>
          </figure>
        )
      })}
    </div>
  )
}

export function GlassOff() {
  const [on, setOn] = useState(true)
  return (
    <div className={styles.demo}>
      <div className={`${styles.stage} ${styles.short}`} {...(on ? {} : { 'data-glass': 'off' })}>
        <Behind kind="art" />
        <div className={`${styles.pane} ${styles.centered}`}>
          <p className={styles.paneTitle}>{on ? 'Glass' : 'Solid'}</p>
          <p className={styles.paneText}>
            {on ? 'What most people see.' : 'What someone who asked for less transparency sees.'}
          </p>
        </div>
      </div>
      <Toggle label="Transparency" checked={on} onChange={setOn} />
    </div>
  )
}

// -------------------------------------------------------------------- tokens

/** Each token with its value read back from <html>, so it follows the source. */
export function GlassTokens({ tokens }: { tokens: GlassToken[] }) {
  const [values, setValues] = useState<Record<string, string>>({})
  useEffect(() => {
    const root = document.documentElement
    const read = () => {
      const css = getComputedStyle(root)
      setValues(Object.fromEntries(tokens.map((t) => [t.name, css.getPropertyValue(t.name).trim()])))
    }
    read()
    const mo = new MutationObserver(read)
    mo.observe(root, { attributes: true, attributeFilter: ['style', 'data-theme'] })
    return () => mo.disconnect()
  }, [tokens])
  return (
    <ul className={styles.tokens}>
      {tokens.map((t) => {
        const color = !t.name.includes('-filter')
        return (
          <li key={t.name} className={styles.token}>
            <span
              className={styles.swatch}
              style={color ? { backgroundImage: `linear-gradient(var(${t.name}), var(${t.name}))` } : undefined}
              aria-hidden="true"
            >
              {color ? null : <KitIcon name="settings" size={16} />}
            </span>
            <div className={styles.tokenBody}>
              <code className={styles.tokenName}>{t.name}</code>
              <p className={styles.small}>
                <InlineCode text={t.usage} />
              </p>
              <code className={styles.value}>{values[t.name] ?? ' '}</code>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
