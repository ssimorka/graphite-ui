import type { Metadata } from 'next'
import { DocsShell } from '@/components/docs-shell'
import { DOCS_NAV, docsCrumbs } from '@/components/docs-nav'
import { SiteFooter } from '@/components/sections/site-footer'
import { Breadcrumb } from '@/components/ui/breadcrumb'
import { NextCard, NextCards, SectionHeading, StatusBadge } from '@/components/doc-blocks'
import { InlineCode } from '../spacing/inline-code'
import { GlassContrast, GlassLayers, GlassOff, GlassStage, GlassStates, GlassTokens } from './demos'
import { readGlassContract } from './read-glass'
import { TOC } from './toc'
import styles from './glass.module.scss'

export const metadata: Metadata = {
  title: 'Glass · Graphite UI',
  description:
    'Graphite glass: the surface for anything that floats. Move a live pane, take it apart layer by layer, and see how it keeps text readable over any page.',
}

const GLASS = [
  'Menus and dropdown lists',
  'Popovers',
  'Date and time picker popups',
  'Toasts',
  'The navigation bar, once content scrolls under it',
]
const SOLID = [
  'The page itself',
  'Inputs, and anything you type into',
  'Tables and contained lists',
  'Long reading',
  'Buttons, tags and other small controls',
]

export default function GlassPage() {
  const contract = readGlassContract()
  return (
    <main id="main-content" className="page-main">
      <DocsShell nav={DOCS_NAV} toc={TOC}>
        <article className={styles.page}>
          <header className={styles.header}>
            <Breadcrumb items={docsCrumbs('/docs/foundations/glass')} />
            <h1 className={styles.title}>Glass</h1>
            <p className={styles.lede}>
              Graphite&rsquo;s surface for anything that floats. It is old window glass, run thick toward
              its foot: it bends and lights the page behind it, and it takes its color from yours.
            </p>
            <div className={styles.badges}>
              <StatusBadge tone="primary">{`Contract ${contract.version}`}</StatusBadge>
              <StatusBadge tone="neutral">{`${contract.tokens.length} tokens`}</StatusBadge>
              <StatusBadge tone="success">Contrast checked</StatusBadge>
            </div>
          </header>

          <section id="try-it" className={styles.block}>
            <SectionHeading
              title="Move it around"
              lede="Drag the pane, or focus it and use the arrow keys. Then change what sits behind it."
            />
            <GlassStage />
          </section>

          <section id="layers" className={styles.block}>
            <SectionHeading
              title="How it is built"
              lede="Six layers make the pane. They ship together, because a blur on its own is only frosted plastic."
            />
            <GlassLayers />
          </section>

          <section id="where" className={styles.block}>
            <SectionHeading
              title="Where it goes"
              lede="Glass tells you something is floating. Content sits on the page and stays solid."
            />
            <div className={styles.rules}>
              {(
                [
                  ['Glass', GLASS, styles.do],
                  ['Solid', SOLID, styles.dont],
                ] as const
              ).map(([title, items, tone]) => (
                <section key={title} className={`${styles.side} ${tone}`}>
                  <h3 className={styles.sideLabel}>{title}</h3>
                  <ul className={styles.sideList}>
                    {items.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </section>

          <section id="states" className={styles.block}>
            <SectionHeading
              title="States and status"
              lede="A state adds to the glass. It never paints over it."
            />
            <GlassStates />
          </section>

          <section id="contrast" className={styles.block}>
            <SectionHeading
              title="Contrast"
              lede="Glass has no background of its own, so its text is measured against the worst page that could sit behind it."
            />
            <GlassContrast />
            <p className={styles.note}>
              Every change is checked against 288 source colors in both themes, over white, black and full-strength
              color. Text passes AA on all of them, including dark glass over white and light glass over black.
            </p>
          </section>

          <section id="off" className={styles.block}>
            <SectionHeading
              title="When glass is off"
              lede="People who ask their device for less transparency or more contrast get a solid surface. So does any browser that cannot draw glass."
            />
            <GlassOff />
          </section>

          <section id="tokens" className={styles.block}>
            <SectionHeading
              title="Tokens"
              lede="Read live from this page, so they change with your color and theme."
            />
            <GlassTokens tokens={contract.tokens} />
          </section>

          <section id="rules" className={styles.block}>
            <SectionHeading title="The rules" lede={`Quoted from the Glass contract (${contract.version}).`} />
            <div className={styles.rules}>
              <section className={`${styles.side} ${styles.do}`}>
                <h3 className={styles.sideLabel}>Rules</h3>
                <ul className={styles.sideList}>
                  {contract.rules.map((r) => (
                    <li key={r}>
                      <InlineCode text={r} />
                    </li>
                  ))}
                </ul>
              </section>
              <section className={`${styles.side} ${styles.dont}`}>
                <h3 className={styles.sideLabel}>Never</h3>
                <ul className={styles.sideList}>
                  {contract.prohibitions.map((r) => (
                    <li key={r}>
                      <InlineCode text={r} />
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </section>

          <section id="next-steps" className={styles.block}>
            <SectionHeading title="Next steps" />
            <NextCards>
              <NextCard href="/create" title="Create">
                Pick a color and take its glass with the theme.
              </NextCard>
              <NextCard href="/docs/foundations/motion" title="Motion">
                How the surfaces that float arrive and leave.
              </NextCard>
              <NextCard href="/docs/accessibility" title="Accessibility">
                Contrast and visitor settings, checked as a set.
              </NextCard>
            </NextCards>
          </section>
        </article>
      </DocsShell>
      <SiteFooter />
    </main>
  )
}
