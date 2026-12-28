'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'
import { Grid, Column } from '@carbon/react'
import { KitIcon } from '@/components/kit-icon'
import type { ContractMeta } from '@/lib/contracts'
import { MeshGradient } from '@/components/mesh-gradient'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Notification } from '@/components/ui/notification'
import { ProgressBar } from '@/components/ui/progress-bar'
import { Select } from '@/components/ui/select'
import { Tag } from '@/components/ui/tag'
import { TextInput } from '@/components/ui/text-input'
import { Toggle } from '@/components/ui/toggle'
import styles from './component-wall.module.scss'

/**
 * The kit's "02 Component wall": eight governed components rendering live from
 * the same tokens the rest of the page uses, each labelled with the version of
 * the contract it implements.
 *
 * The previews are the real components, not pictures of them — that is the
 * whole claim the section makes, so a screenshot here would be a lie.
 */
export function ComponentWall({
  contracts,
}: {
  contracts: Record<string, ContractMeta>
}) {
  // Local state so the interactive specimens actually respond. They are
  // demonstrations, not a form, so nothing is submitted anywhere.
  const [toggled, setToggled] = useState(true)
  const [checked, setChecked] = useState(true)

  const Card = ({ name, children }: { name: string; children: ReactNode }) => {
    const meta = contracts[name]
    return (
      <li className={styles.card}>
        <div className={styles.preview}>{children}</div>
        {/* The card's foot: the contract badge, then the component's name as
            the filled corner action. That action is the link, and its overlay
            stretches over the card so the whole card opens the page. The
            specimens stay live above the overlay: see .preview. */}
        <div className={styles.meta}>
          <div className={styles.badges}>
            {/* The version lives in the contract's front matter. The kit
                set's description carries a copy (a `Graphite: governed`
                line, rules 5 and 6), but that is stamped by hand and only
                reaches consumers when the library is republished, so it can
                lag. Reading the contract means the badge cannot go stale. */}
            <span className={styles.badge}>
              {meta ? `Contract ${meta.version}` : 'Ungoverned'}
            </span>
          </div>
          {meta ? (
            <Button asChild variant="primary" size="lg" className={styles.cta}>
              <a href={`/docs/components/${meta.slug}`}>
                {name}
                <KitIcon name="arrow-small-right" className={styles.ctaIcon} />
              </a>
            </Button>
          ) : (
            <p className={styles.name}>{name}</p>
          )}
        </div>
      </li>
    )
  }

  return (
    <section className={styles.section} aria-labelledby="wall-title">
      {/* Kit 13535:15189, the neutralVariant variant. */}
      <MeshGradient family="neutralVariant" />
      <Grid>
        <Column sm={4} md={8} lg={16}>
          {/* No Reveal: this section starts above the fold, under a hero that stops
              short of it, and would sit there blank until scrolled to. */}
          <div>
            <div className={styles.heading}>
              <h2 className={styles.title} id="wall-title">
                The components, live
              </h2>
              <p className={styles.body}>
                The real components, built from the Figma kit and painted by the
                same tokens as this page, so they repaint when the color above
                changes. Each badge is a contract version: a contract is the
                component&apos;s written spec, and automated checks compare the
                code against it. <a href="/docs/glossary">Glossary</a>
              </p>
            </div>

            <ul className={styles.wall}>
              <Card name="Button">
                <Button variant="primary">
                  Button
                  <KitIcon name="plus-small" />
                </Button>
              </Card>

              <Card name="Tag">
                <Tag variant="primary">Tag</Tag>
              </Card>

              <Card name="Toggle">
                <Toggle
                  id="wall-toggle"
                  label="Label"
                  checked={toggled}
                  onChange={setToggled}
                />
              </Card>

              <Card name="Text input">
                <TextInput
                  id="wall-input"
                  label="Label"
                  placeholder="Placeholder text"
                  helpText="Optional helper text"
                />
              </Card>

              <Card name="Notification">
                <Notification variant="info" title="Title" body="Message" />
              </Card>

              <Card name="Progress bar">
                <ProgressBar value={50} label="Progress bar label" helperText="Optional helper text" />
              </Card>

              <Card name="Select">
                <Select
                  id="wall-select"
                  label="Select label"
                  options={[
                    { value: '1', label: 'First' },
                    { value: '2', label: 'Second' },
                  ]}
                />
              </Card>

              <Card name="Checkbox">
                <Checkbox
                  id="wall-checkbox"
                  label="Checkbox label"
                  checked={checked}
                  onChange={setChecked}
                />
              </Card>
            </ul>
          </div>
        </Column>
      </Grid>
    </section>
  )
}
