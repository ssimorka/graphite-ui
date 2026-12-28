'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { LogoGithub } from '@carbon/icons-react'
import { KitIcon } from '@/components/kit-icon'
import { Button } from '@/components/ui/button'
import { useTheme, COVER_SOURCE_HEX } from '@/components/theme-provider'
import { ColorPickerPopover } from '@/components/color-picker'
import { Brand } from '@/components/brand'
import { DayNight } from '@/components/day-night'
import { motionMs } from '@/lib/motion'
import { useSheetDrag } from '@/components/use-sheet-drag'
import { NavigationMenu, type NavItem } from '@/components/ui/navigation-menu'
import { TreeView } from '@/components/ui/tree-view'
import { useOverlay } from '@/components/ui/overlay'
import { DOCS_NAV } from '@/components/docs-nav'
import { SearchPalette } from '@/components/search/search-palette'
import styles from './site-header.module.scss'

// The kit's header nav, with every label pointed at something that exists:
// Create is the theme builder, Figma kit the page for both editions.
const NAV_ITEMS: [NavItem, ...NavItem[]] = [
  { href: '/docs', label: 'Docs' },
  { href: '/gallery', label: 'Components' },
  { href: '/create', label: 'Create' },
  { href: '/figma-kit', label: 'Figma kit' },
]

function withCurrent(pathname: string): [NavItem, ...NavItem[]] {
  return NAV_ITEMS.map((item) => ({
    ...item,
    current: pathname === item.href || pathname.startsWith(`${item.href}/`),
  })) as [NavItem, ...NavItem[]]
}

/**
 * The mobile nav tray: slides in from the left under the bar, so the menu
 * button stays in view as its close control.
 *
 * Dismissal and the focus trap come from the shared Overlay base, as they did
 * when this was a Modal. What differs is the exit: Overlays unmount on close
 * with no exit motion, because Popover's nesting throw depends on it. The tray
 * has no such throw, so it stays mounted (and inert) through its slide-out.
 */
function Tray({
  open,
  onClose,
  children,
}: {
  open: boolean
  onClose: () => void
  children: ReactNode
}) {
  const [mounted, setMounted] = useState(open)
  if (open && !mounted) setMounted(true)

  // A timer rather than animationend, which a background tab may never fire.
  // Just past the slide-out in site-header.module.scss, which runs at the fast
  // token: read from the variable, so the two cannot drift.
  useEffect(() => {
    if (open || !mounted) return
    const t = setTimeout(() => setMounted(false), motionMs('fast', { fallback: 120 }) + 40)
    return () => clearTimeout(t)
  }, [open, mounted])

  const ref = useOverlay<HTMLDivElement>({
    open,
    onDismiss: () => onClose(),
    trapFocus: true,
  })
  // Swiped back to the left to close, and caught mid-slide.
  const drag = useSheetDrag(ref, { edge: 'left', onDismiss: onClose })

  if (!mounted) return null

  return (
    <div className={styles.tray} data-state={open ? 'open' : 'closed'} inert={!open}>
      <div className={styles.trayScrim} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        tabIndex={-1}
        className={styles.trayPanel}
        onPointerDown={drag.onPointerDown}
      >
        {children}
      </div>
    </div>
  )
}

/**
 * The app shell's header bar: site chrome, deliberately not a system
 * component. `docs/contracts/navigation-menu.md` (2.0.0) prohibits folding a
 * header bar, a global action rail or a collapsible side panel into
 * NavigationMenu.
 *
 * The desktop bar renders its own nav items rather than composing
 * NavigationMenu: the kit calls its "Site nav item" chrome outside the
 * governed set, and its underline indicator is not the inset side bar
 * NavigationMenu's contract specifies. The mobile panel still composes the
 * component, vertically, which is where that indicator reads correctly.
 *
 * Replaces @carbon/react's UI shell — `Header`, `HeaderName`,
 * `HeaderNavigation`, `HeaderMenuItem`, `HeaderMenuButton`, `HeaderGlobalBar`,
 * `HeaderGlobalAction`, `SkipToContent`, `SideNav` — which is step 1 of the
 * build order in `docs/SHADCN-MIGRATION.md`.
 */
export function SiteHeader() {
  const { theme, toggleTheme, sourceHex, setSourceHex } = useTheme()
  const isDark = theme === 'dark'
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuToggled, setMenuToggled] = useState(false)
  // The menu button goes away at lg, so an open tray would be left with no
  // way to close it but Escape.
  useEffect(() => {
    const lg = window.matchMedia('(min-width: 1056px)')
    const close = () => lg.matches && setMenuOpen(false)
    lg.addEventListener('change', close)
    return () => lg.removeEventListener('change', close)
  }, [])
  const [searchOpen, setSearchOpen] = useState(false)
  // Stable, because the Overlay hook re-runs on a new onDismiss and would send
  // focus back to the trigger while someone is typing.
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  // The palette drops from whichever trigger is on screen: the field from lg,
  // the icon button below it. ⌘K opens it from the same place.
  const searchField = useRef<HTMLButtonElement>(null)
  const searchIcon = useRef<HTMLButtonElement>(null)
  const searchAnchor = useCallback(
    () =>
      [searchField.current, searchIcon.current].find((el) => el && el.offsetParent !== null) ??
      null,
    [],
  )
  const pathname = usePathname()
  const items = withCurrent(pathname)

  // The bar is glass once something is under it: as soon as the page scrolls,
  // and from the start on the home page, whose hero runs up beneath it.
  const [scrolled, setScrolled] = useState(false)
  // Glass gives way to the page (glass.md): the bar shrinks on the way down.
  const [small, setSmall] = useState(false)
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    let last = window.scrollY
    const read = () => {
      const y = window.scrollY
      setScrolled(y > 0)
      // Past the first screenful of header, down steps it back and up brings it
      // back. 6 of slack, so a resting trackpad does not flicker it. A bar that
      // is open or focused stays full: its panels hang from it.
      if (Math.abs(y - last) < 6) return
      const busy = header.current?.matches(':focus-within, :hover, :has([aria-expanded="true"])')
      setSmall(y > last && y > 128 && !busy)
      last = y
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [])
  const glass = scrolled || pathname === '/'

  // The hint names the key the reader has. Set after mount, so the server and
  // the first client render agree on ⌘K.
  const [searchKey, setSearchKey] = useState('⌘K')
  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) setSearchKey('Ctrl K')
  }, [])

  // ⌘K or Ctrl K anywhere, and "/" when not already typing into something.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      const typing =
        !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((v) => !v)
      } else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <header
      ref={header}
      className={`${styles.header} ${glass ? styles.glass : ''} ${small ? styles.small : ''}`}
      onPointerEnter={() => setSmall(false)}
      onFocus={() => setSmall(false)}
    >
      <a className={styles.skip} href="#main-content">
        Skip to main content
      </a>
      <div className={styles.inner}>
        {/* First in the DOM, not just visually: below lg the kit puts this at
            the far left, and reordering with CSS alone would leave the tab
            order disagreeing with what is on screen. */}
        <Button
          variant="ghost"
          size="icon-lg"
          className={styles.menuButton}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => {
            setMenuToggled(true)
            setMenuOpen((v) => !v)
          }}
        >
          {/* Keyed, so each swap remounts and spins the new glyph in. Not on
              first paint: only once the button has been used. */}
          <span
            key={menuOpen ? 'close' : 'menu'}
            className={menuToggled ? styles.menuIconSpin : styles.menuIcon}
          >
            {menuOpen ? <KitIcon name="cross-small" /> : <KitIcon name="menu-burger" />}
          </span>
        </Button>

        <a className={styles.brand} href="/">
          <Brand />
        </a>

        <nav className={styles.nav} aria-label="Main">
          <ul className={styles.navList}>
            {items.map((item) => (
              <li key={item.href}>
                <a
                  className={styles.navLink}
                  href={item.href}
                  aria-current={item.current ? 'page' : undefined}
                >
                  {item.label}
                  <span className={styles.navIndicator} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          {/* The kit's 232px field, as a button: it opens the search dialog
              rather than taking input itself, so the results have room. Below
              lg the kit hides the field; the icon button stands in for it. */}
          <button
            type="button"
            ref={searchField}
            className={styles.search}
            aria-haspopup="dialog"
            aria-keyshortcuts="Control+K Meta+K /"
            onClick={() => setSearchOpen(true)}
          >
            <KitIcon name="search" size={16} className={styles.searchIcon} aria-hidden="true" />
            <span className={styles.searchPlaceholder}>Search docs</span>
            <kbd className={styles.searchKey} aria-hidden="true">
              {searchKey}
            </kbd>
          </button>
          <Button
            variant="ghost"
            size="icon-lg"
            ref={searchIcon}
            className={styles.searchButton}
            aria-label="Search documentation"
            aria-haspopup="dialog"
            onClick={() => setSearchOpen(true)}
          >
            <KitIcon name="search" />
          </Button>

          {/* The one icon here that is not the kit's: a brand mark is not a
              system icon, so the mocks keep the GitHub mark local too. */}
          <Button variant="ghost" size="icon-lg" asChild className={styles.repo}>
            <a
              href="https://github.com/ssimorka/graphite-ui"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Graphite UI on GitHub"
            >
              <LogoGithub size={16} />
            </a>
          </Button>

          {/* The kit pairs a filled square theme toggle with the source chip
              as one unit, so they sit in a shared group with no gap. */}
          <div className={styles.controlGroup}>
            <button
              type="button"
              className={styles.themeToggle}
              aria-label={
                isDark ? 'Switch to light theme' : 'Switch to dark theme'
              }
              onClick={toggleTheme}
            >
              {/* The glyph is the current theme, as the kit's header draws
                  it (fi-rs-moon on dark); the label says what a press does.
                  A change sets one body and raises the other. */}
              <DayNight dark={isDark} />
            </button>
            <ColorPickerPopover
              value={sourceHex || COVER_SOURCE_HEX}
              onChange={setSourceHex}
            />
          </div>

        </div>
      </div>
      {/* Mobile nav is a tray, not a Modal and not a Sheet: a collapsible side
          panel is site chrome by navigation-menu.md's own prohibition, so it
          lives here and costs no new contract. Dismissal on link click is
          delegated here rather than added to NavigationMenu as a prop, which
          would be a contract change for a concern that belongs to the shell. */}
      <Tray open={menuOpen} onClose={() => setMenuOpen(false)}>
        <div
          className={styles.mobileNav}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('a')) setMenuOpen(false)
          }}
        >
          <div className={`${styles.mainNav} ${styles.trayGroup}`} style={{ '--g': 0 } as CSSProperties}>
            <NavigationMenu items={items} orientation="vertical" label="Main" />
          </div>
          {/* The docs sidebar is hidden below lg, as in the kit's Medium and
              Small frames, so its links live here instead: the same Tree view,
              groups as branches and pages as link leaves. The three site links
              above stay a flat NavigationMenu, the case it keeps. */}
          {pathname.startsWith('/docs') ? (
            <div className={`${styles.mobileGroup} ${styles.trayGroup}`} style={{ '--g': 1 } as CSSProperties}>
              <TreeView
                label="Docs"
                icons={false}
                selected={pathname}
                defaultExpanded={DOCS_NAV.map((g) => `group:${g.label}`)}
                nodes={DOCS_NAV.map((g) => ({
                  id: `group:${g.label}`,
                  label: g.label,
                  children: g.items.map((item) => ({ id: item.href, label: item.label, href: item.href })),
                }))}
              />
            </div>
          ) : null}
        </div>
      </Tray>
      <SearchPalette open={searchOpen} onClose={closeSearch} anchor={searchAnchor} />
    </header>
  )
}
