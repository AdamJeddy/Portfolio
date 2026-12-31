// Homepage presentation copy and assets; full project content stays in projects.ts.
export const homepageProjects = [
  {
    slug: 'layla-ai',
    label: 'AI beauty coach',
    brand: { src: '/images/signal/faces-logo.svg', width: 589, height: 165, alt: 'FACES' },
    summary: 'Personal beauty advice and in-chat shopping, built into the FACES app.',
    src: '/images/signal/layla-fragrance-showcase.webp',
    width: 1200, height: 900,
    mobile: { src: '/images/signal/layla-fragrance-mobile.webp', width: 800, height: 1067 },
    alt: 'Layla beauty coach recommending Tom Ford Ombré Leather and Armani Stronger With You Absolutely, with matching perfume bottles beside the phone.',
    caption: 'The beauty coach / FACES app',
  },
  {
    slug: 'qeemat',
    label: 'Featured project',
    summary: 'Track prices and compare offers across UAE stores.',
    src: '/images/signal/qeemat-showcase.webp',
    width: 1200, height: 1100,
    alt: 'Qeemat concept presentation showing a product watchlist and price history.',
    caption: 'Product concept / Android',
  },
] as const

export const fortyGuardFeature = {
  slug: 'fortyguard',
  label: 'Temperature intelligence',
  summary: 'I led engineering on a dashboard for mapping heat at street level.',
  src: '/images/projects/fortyguard/waterfront-thermal.webp',
  width: 1536, height: 1024,
  mobile: { src: '/images/projects/fortyguard/waterfront-thermal-mobile.webp', width: 840, height: 560 },
  alt: 'Illustrated Abu Dhabi–inspired waterfront with red heat along exposed roads fading through yellow into blue shaded areas.',
  caption: 'Abu Dhabi–inspired waterfront / illustrative temperatures',
} as const

export const projectIndexFeatures = [...homepageProjects, fortyGuardFeature] as const
