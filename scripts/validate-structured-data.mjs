import { readdir, readFile } from 'node:fs/promises'
import { join, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import domino from '@mixmark-io/domino'

// Google validates schema.org DateTime properties as ISO 8601 date-times. A bare
// date such as "2026-11-01" is a schema.org Date, so Search Console reports
// "Invalid datetime value for 'dateModified'". Require a time and an offset, the
// same shape the site publishes (for example 2026-11-01T00:00:00+04:00).
const ISO_8601_DATETIME =
  /^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d)(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/

const DATETIME_PROPERTIES = new Set(['dateCreated', 'dateModified', 'datePublished'])

/**
 * Returns every `dateCreated`/`dateModified`/`datePublished` value that is not a
 * valid ISO 8601 date-time, along with the JSON path where it was found.
 */
export function findInvalidDatetimes(structuredData) {
  const issues = []

  function visit(current, path) {
    if (Array.isArray(current)) {
      current.forEach((item, index) => visit(item, `${path}[${index}]`))
      return
    }
    if (!current || typeof current !== 'object') return

    for (const [property, value] of Object.entries(current)) {
      const valuePath = path ? `${path}.${property}` : property
      if (DATETIME_PROPERTIES.has(property)) {
        for (const candidate of Array.isArray(value) ? value : [value]) {
          if (!isIsoDateTime(candidate)) issues.push({ path: valuePath, value: candidate })
        }
        continue
      }
      visit(value, valuePath)
    }
  }

  visit(structuredData, '')
  return issues
}

function isIsoDateTime(value) {
  if (typeof value !== 'string') return false
  const match = ISO_8601_DATETIME.exec(value)
  if (!match) return false
  const [, year, month, day] = match
  const monthNumber = Number(month)
  if (monthNumber < 1 || monthNumber > 12) return false
  // Date.parse normalizes impossible dates such as 2026-02-30, so check the
  // calendar day against the month explicitly.
  const daysInMonth = new Date(Date.UTC(Number(year), monthNumber, 0)).getUTCDate()
  return Number(day) >= 1 && Number(day) <= daysInMonth
}

/**
 * Scans every exported HTML page for JSON-LD date values and throws when one
 * would fail Google's DateTime validation, naming the page and property.
 */
export async function validateStructuredData(outputDirectory) {
  const root = resolve(outputDirectory)
  const issues = []
  const files = await readdir(root, { recursive: true })

  for (const file of files.filter(file => file.endsWith('.html'))) {
    const page = file.split(sep).join('/')
    if (page === '404.html' || page.startsWith('_not-found')) continue
    const html = await readFile(join(root, file), 'utf8')
    const document = domino.createWindow(html).document
    for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
      const text = script.textContent.trim()
      if (!text) continue
      let structuredData
      try {
        structuredData = JSON.parse(text)
      } catch {
        issues.push({ page, path: '(root)', value: text.slice(0, 80), reason: 'invalid JSON-LD' })
        continue
      }
      for (const issue of findInvalidDatetimes(structuredData)) {
        issues.push({ page, ...issue, reason: 'invalid datetime' })
      }
    }
  }

  if (issues.length > 0) {
    const details = issues
      .map(issue => `  ${issue.page}: ${issue.path} = ${JSON.stringify(issue.value)} (${issue.reason})`)
      .join('\n')
    throw new Error(
      `Invalid structured data date values:\n${details}\n` +
        'Publish full ISO 8601 date-times with an offset (for example 2026-11-01T00:00:00+04:00); ' +
        'Google Search Console rejects date-only values with "Invalid datetime value".',
    )
  }

  return issues
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const outputDirectory = process.argv[2] ?? 'out'
  await validateStructuredData(outputDirectory)
  console.log(`Structured data date values are valid in ${outputDirectory}.`)
}
