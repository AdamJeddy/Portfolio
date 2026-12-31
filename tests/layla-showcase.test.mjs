import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const showcasePath = new URL('../src/components/projects/LaylaShowcase.tsx', import.meta.url)
const experiencePath = new URL('../src/components/projects/LaylaExperience.tsx', import.meta.url)
const showcaseDataPath = new URL('../src/lib/layla-showcase.ts', import.meta.url)
const showcaseStylesPath = new URL('../src/components/projects/LaylaShowcase.module.css', import.meta.url)

test('Layla tells the product story in the shopper journey order', async () => {
  const [showcaseSource, experienceSource] = await Promise.all([
    readFile(showcasePath, 'utf8'),
    readFile(experiencePath, 'utf8'),
  ])
  const journeySections = [
    'id="entry-points"',
    'id="beauty-passport"',
    'id="shop-with-layla"',
    'id="after-purchase"',
  ]

  const positions = journeySections.map(section => experienceSource.indexOf(section))

  assert.ok(positions.every(position => position >= 0))
  assert.deepEqual([...positions].sort((first, second) => first - second), positions)
  assert.ok(showcaseSource.indexOf('<LaylaExperience />') < showcaseSource.indexOf('id="my-role"'))
})

test('Layla integrates the Beauty Passport inside one hero scene', async () => {
  const [source, data] = await Promise.all([
    readFile(showcasePath, 'utf8'),
    readFile(showcaseDataPath, 'utf8'),
  ])
  const heroStart = source.indexOf('<figure className={styles.heroVisual}>')
  const heroMarkup = source.slice(heroStart, source.indexOf('</figure>', heroStart))

  assert.match(heroMarkup, /laylaEditorialHero\.src/)
  assert.doesNotMatch(heroMarkup, /laylaPassportOverview\.src/)
  assert.doesNotMatch(heroMarkup, /heroProductScreen/)
  assert.match(source, /<h1 id="layla-title">Layla AI<\/h1>/)
  assert.match(source, /Personal beauty advice and in-chat shopping, built into FACES\./)
  const heroCopy = source.slice(source.indexOf('<h1 id="layla-title">'), heroStart)
  assert.match(heroCopy, /href="#my-role"/)
  assert.match(heroCopy, /href="#reported-impact".*laylaReportedImpact\[0\]\.value/)
  assert.match(data, /layla-editorial-hero-v2-1536\.webp/)
  assert.match(data, /layla-editorial-hero-v2-900\.webp/)
})

test('Layla gives the integrated hero image a full editorial panel', async () => {
  const styles = await readFile(showcaseStylesPath, 'utf8')

  assert.match(styles, /\.heroVisual\s*\{[^}]*align-self: stretch;[^}]*min-height: 700px;/s)
  assert.match(styles, /\.editorialHero\s*\{[^}]*position: absolute;[^}]*height: 100%;/s)
})

test('Layla gives Search and PDP entry points purpose-built visual surfaces', async () => {
  const [data, styles] = await Promise.all([
    readFile(showcaseDataPath, 'utf8'),
    readFile(showcaseStylesPath, 'utf8'),
  ])

  assert.match(data, /layla-search-entry-v2\.webp/)
  assert.match(data, /layla-pdp-entry-v2\.webp/)
  assert.match(styles, /\.entryPointScreenshot img\s*\{[^}]*object-fit: contain;/s)
  assert.doesNotMatch(styles, /\.entryPoint:nth-child\(-n \+ 2\) \.entryPointScreenshot img\s*\{[^}]*object-fit: cover;/s)
})

test('Layla preserves each entry-point surface without zooming or cropping', async () => {
  const styles = await readFile(showcaseStylesPath, 'utf8')

  assert.match(styles, /\.entryPoint\s*\{[^}]*grid-template-rows: auto minmax\(0, 1fr\);/s)
  assert.match(styles, /\.entryPointScreenshot\s*\{[^}]*aspect-ratio: 4 \/ 3;/s)
  assert.doesNotMatch(styles, /\.entryPoint:nth-child\(-n \+ 2\)\s*\{[^}]*grid-template-rows:/s)
})

test('Layla documents chat, Beauty Shelf, support, and reported impact with product evidence', async () => {
  const [experience, data] = await Promise.all([
    readFile(experiencePath, 'utf8'),
    readFile(showcaseDataPath, 'utf8'),
  ])

  assert.match(data, /layla-chat-entry\.webp/)
  assert.match(data, /product-identification\.webp/)
  assert.match(data, /layla-order-support-v1\.webp/)
  assert.match(data, /2\.5×/)
  assert.match(experience, /iOS checkout/)
  assert.match(experience, /Illustrative support state/)
})
