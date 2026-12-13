import { obsidianCatalog } from '@/lib/obsidian-catalog'

export const dynamic = 'force-static'

export function GET() {
  return Response.json(obsidianCatalog)
}
