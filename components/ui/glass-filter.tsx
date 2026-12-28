'use client'

import { useEffect } from 'react'

// The glass's thickness, top to foot: how much of the ripple each height gets.
// Little until the lower third, most at the bottom edge.
const SAG = `data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1' preserveAspectRatio='none'><linearGradient id='g' x2='0' y2='1'><stop offset='0' stop-color='rgb(25,25,25)'/><stop offset='0.55' stop-color='rgb(80,80,80)'/><stop offset='0.85' stop-color='rgb(190,190,190)'/><stop offset='1' stop-color='rgb(255,255,255)'/></linearGradient><rect width='1' height='1' fill='url(#g)'/></svg>",
)}`

type Brands = { userAgentData?: { brands?: { brand: string }[] } }

/**
 * The ripple in Graphite's glass, mounted once per page.
 *
 * Only Chromium draws an SVG filter inside backdrop-filter, and no feature
 * query can ask, so this asks the browser what it is and sets
 * data-glass="bend" on <html>. Everywhere else, and without this component,
 * glass keeps its tint, light and foot over a plain blur.
 *
 * See docs/contracts/foundations/glass.md.
 */
export function GlassFilter() {
  useEffect(() => {
    const brands = (navigator as Navigator & Brands).userAgentData?.brands
    if (!brands?.some((b) => b.brand === 'Chromium')) return
    const root = document.documentElement
    root.dataset.glass = 'bend'
    return () => {
      delete root.dataset.glass
    }
  }, [])

  return (
    // Not display: none, which would leave the filter with nothing to resolve.
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      <filter id="graphite-glass" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.0025 0.009" numOctaves={1} seed={11} result="waves" />
        <feImage href={SAG} preserveAspectRatio="none" result="sag" />
        <feComposite in="waves" in2="sag" operator="arithmetic" k1={1} k2={0} k3={-0.5} k4={0.5} result="bend" />
        <feDisplacementMap in="SourceGraphic" in2="bend" scale={64} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  )
}
