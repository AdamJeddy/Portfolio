import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import assert from 'node:assert/strict'
import { findInvalidDatetimes, validateStructuredData } from '../scripts/validate-structured-data.mjs'

const validProfilePage = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  dateCreated: '2026-10-01T09:00:00+04:00',
  dateModified: '2026-11-01T00:00:00+04:00',
}

function pageHtml(jsonLd) {
  return `<!doctype html><html><head><title>Page</title><script type="application/ld+json">${JSON.stringify(jsonLd)}</script></head><body><main><h1>Page</h1></main></body></html>`
}

async function withOutputDirectory(run) {
  const output = await mkdtemp(join(tmpdir(), 'portfolio-structured-data-'))
  try {
    await run(output)
  } finally {
    await rm(output, { recursive: true, force: true })
  }
}

test('accepts ISO 8601 date-times with a timezone offset', () => {
  assert.deepEqual(findInvalidDatetimes(validProfilePage), [])
})

test('rejects the date-only value that Search Console flags as an invalid datetime', () => {
  assert.deepEqual(findInvalidDatetimes({ '@type': 'ProfilePage', dateModified: '2026-11-01' }), [
    { path: 'dateModified', value: '2026-11-01' },
  ])
})

test('finds invalid values inside @graph nodes and reports their JSON path', () => {
  const issues = findInvalidDatetimes({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Person', name: 'Adam Ahsan' },
      { '@type': 'TouristTrip', datePublished: '2026-11-14', dateModified: '2026-11-14' },
    ],
  })
  assert.deepEqual(issues, [
    { path: '@graph[1].datePublished', value: '2026-11-14' },
    { path: '@graph[1].dateModified', value: '2026-11-14' },
  ])
})

test('rejects malformed, timezone-less, and non-string date values', () => {
  assert.equal(findInvalidDatetimes({ dateModified: 'yesterday' }).length, 1)
  assert.equal(findInvalidDatetimes({ dateModified: '2026-11-01T00:00:00' }).length, 1)
  assert.equal(findInvalidDatetimes({ dateModified: 20261101 }).length, 1)
  assert.equal(findInvalidDatetimes({ dateModified: '2026-02-30T00:00:00+04:00' }).length, 1)
})

test('accepts a clean export directory and ignores the 404 page', async () => {
  await withOutputDirectory(async (output) => {
    await writeFile(join(output, 'index.html'), pageHtml(validProfilePage))
    await writeFile(join(output, '404.html'), pageHtml({ '@type': 'Thing', dateModified: '2026-11-01' }))
    await validateStructuredData(output)
  })
})

test('fails with the page and property when an exported page has an invalid datetime', async () => {
  await withOutputDirectory(async (output) => {
    await writeFile(join(output, 'index.html'), pageHtml(validProfilePage))
    await writeFile(join(output, 'about.html'), pageHtml({ ...validProfilePage, dateModified: '2026-11-01' }))
    await assert.rejects(validateStructuredData(output), (error) => {
      assert.match(error.message, /about\.html/)
      assert.match(error.message, /dateModified/)
      assert.match(error.message, /2026-11-01/)
      return true
    })
  })
})
