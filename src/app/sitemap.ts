import type { MetadataRoute } from 'next'
import { posts } from '@/lib/posts'
import { projects } from '@/lib/projects'
import { obsidianPath } from '@/lib/obsidian-catalog'
import { SITE_URL } from '@/lib/site'
import { trips } from '@/lib/travel'
import { chinaCostsPath } from '@/lib/travel/china-costs'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/about` },
    { url: `${SITE_URL}/contact` },
    { url: `${SITE_URL}/projects` },
    ...projects.map((project) => ({ url: `${SITE_URL}/projects/${project.slug}` })),
    { url: `${SITE_URL}${obsidianPath}` },
    { url: `${SITE_URL}/writing` },
    { url: `${SITE_URL}/travel` },
    ...trips.map((trip) => ({
      url: `${SITE_URL}/travel/${trip.slug}`,
      lastModified: new Date(`${trip.updatedAt}T00:00:00+04:00`),
    })),
    { url: `${SITE_URL}${chinaCostsPath}` },
    // Real content dates only: static pages and projects deliberately omit
    // lastModified rather than publishing a build-time or site-wide constant.
    ...posts.map((post) => ({
      url: `${SITE_URL}/writing/${post.slug}`,
      lastModified: new Date(`${post.updatedAt}T00:00:00+04:00`),
    })),
  ]
}
