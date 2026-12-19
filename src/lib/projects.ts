export interface ProjectLink {
  label: string
  href: string
}

export interface ProjectItem {
  slug: string
  title: string
  description: string
  details?: string[]
  links: ProjectLink[]
  year?: number
}

export const projects: ProjectItem[] = [
  {
    slug: 'layla-ai',
    title: 'Layla AI',
    description: 'The region’s first large-scale AI beauty assistant, built into the FACES app for personalized advice, product recommendations, and in-chat shopping.',
    details: [
      'Layla AI is the region’s first large-scale AI beauty assistant, built into the FACES app. Customers can chat for instant beauty advice, receive personalized product recommendations, and add products to their bag directly from the conversation. The experience spans skincare, makeup, fragrance, and haircare.',
      'I built Layla’s core: the backend and the AI features behind her conversational guidance. The FACES app’s screens and shop surfaces were built by the app team; my work powered the experience inside it.',
    ],
    links: [
      {
        label: 'View on App Store',
        href: 'https://apps.apple.com/ae/app/faces-beauty-%D9%81%D9%8A%D8%B3%D8%B2/id1531855095',
      },
      {
        label: 'View on Google Play',
        href: 'https://play.google.com/store/apps/details?id=com.faces.androidapp',
      },
      {
        label: 'Read the launch story',
        href: 'https://www.chalhoubgroup.com/en/media/330/chalhoub-group-debuts-a-proprietary-generative-ai-engine-that-drives-25x-higher-conversions-and-reshapes-digital-beauty-retail-in-the-middle-east',
      },
    ],
    year: 2025,
  },
  {
    slug: 'qeemat',
    title: 'Qeemat',
    description: 'Qeemat is an Android app for tracking price drops, watching store pages, and comparing offers across UAE stores.',
    links: [
      { label: 'Get the Android alpha', href: 'https://github.com/AdamJeddy/Qeemat/releases/tag/v0.7.0-alpha' },
      { label: 'View code', href: 'https://github.com/AdamJeddy/Qeemat' },
    ],
    year: 2026,
  },
]

export function getProjectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug)
}
