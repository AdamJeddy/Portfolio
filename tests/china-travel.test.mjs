import { access, readFile, readdir, stat } from 'node:fs/promises'
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import assert from 'node:assert/strict'
import { getSignalSweepPresentation } from '../src/lib/signal-sweep.ts'
import { chinaMedia } from '../src/lib/travel/china-media.ts'
import { chinaTrip } from '../src/lib/travel/china.ts'

const dataPath = new URL('../src/lib/travel/china.ts', import.meta.url)
const mediaPath = new URL('../src/lib/travel/china-media.ts', import.meta.url)
const componentPath = new URL('../src/components/travel/ChinaTrip.tsx', import.meta.url)
const heroComponentPath = new URL('../src/components/travel/ChinaHeroMedia.tsx', import.meta.url)
const cssPath = new URL('../src/app/travel/china.css', import.meta.url)
const travelLayoutPath = new URL('../src/app/travel/layout.tsx', import.meta.url)
const travelLibPath = new URL('../src/lib/travel.ts', import.meta.url)
const mediaRegistryPath = new URL('../src/lib/travel/media.ts', import.meta.url)
const tripPagePath = new URL('../src/app/travel/[slug]/page.tsx', import.meta.url)
const publicRoot = new URL('../public/', import.meta.url)

const exists = (url) => access(url).then(() => true).catch(() => false)

test('china trip data is the November–December route through three cities', async () => {
  const data = await readFile(dataPath, 'utf8')

  assert.match(data, /slug: 'china'/)
  assert.match(data, /country: 'China'/)
  assert.match(data, /countryCode: 'CN'/)
  assert.match(data, /layout: 'route'/)
  assert.match(data, /2026-11-23/)
  assert.match(data, /2026-12-05/)
  assert.match(data, /23 November – 5 December 2026/)
  assert.match(data, /photoCount: 2014/)
  assert.match(data, /routeLabel: 'Shanghai → Guangzhou → Shenzhen'/)
  assert.doesNotMatch(data, /Dubai →/)
  assert.match(data, /Thirteen days, three cities, one line south\./)
  assert.match(data, /A one-way trip from Shanghai’s old city to Shenzhen’s harbour/)
  assert.doesNotMatch(data, /\b[Tt]welve [Dd]ays\b/)
  assert.match(data, /name: 'Museum of Contemporary Art and Urban Planning'/)
  assert.doesNotMatch(data, /gate 303/i)
  assert.match(data, /id: 'shanghai'/)
  assert.match(data, /id: 'guangzhou'/)
  assert.match(data, /id: 'shenzhen'/)
  assert.match(data, /上海/)
  assert.match(data, /广州/)
  assert.match(data, /深圳/)

  // The record reads thirteen days and twelve nights.
  const days =
    Math.round(
      (Date.parse(`${chinaTrip.dates.to}T00:00:00Z`) - Date.parse(`${chinaTrip.dates.from}T00:00:00Z`)) / 86_400_000,
    ) + 1
  assert.equal(days, 13, 'trip spans thirteen days')
  assert.equal(days - 1, 12, 'trip spans twelve nights')
  assert.equal(chinaTrip.dates.label, '23 November – 5 December 2026')
  assert.equal(chinaTrip.routeLabel, 'Shanghai → Guangzhou → Shenzhen')

  // The intro is a short, high-level summary without day counts.
  const intro = chinaTrip.intro.join(' ')
  assert.equal(chinaTrip.intro.length, 1, 'intro is a single short paragraph')
  assert.ok(intro.split(/\s+/).length <= 90, `intro should stay short, got ${intro.split(/\s+/).length} words`)
  assert.doesNotMatch(intro, /\b(?:days?|nights?)\b/i)
  assert.doesNotMatch(data, /escalator/i)

  // The page is a city-by-city catalogue now: every chapter lists its places,
  // and the travel-only stops and cut places have been dropped.
  assert.deepEqual(
    chinaTrip.chapters.map((chapter) => chapter.placeIds.length),
    [12, 8, 7],
    'places are grouped under Shanghai, Guangzhou and Shenzhen',
  )
  const catalogueIds = new Set(chinaTrip.places.map((place) => place.id))
  for (const chapter of chinaTrip.chapters) {
    for (const id of chapter.placeIds) assert.ok(catalogueIds.has(id), `unknown place id in ${chapter.id}: ${id}`)
  }
  for (const gone of [
    'hongqiao-station',
    'guangzhou-south',
    'shenzhen-airport',
    'shanghai-old-street',
    'huanlong-camera-market',
    'yanyun-west',
    'zhanxi-market',
    'yide-road',
  ]) {
    assert.ok(!catalogueIds.has(gone), `${gone} should no longer be listed`)
  }
  for (const added of [
    'yuyuan-bazaar',
    'french-concession',
    'apoli-itabakery',
    'wantong-market',
    'onelink-plaza',
    'zhanxi-clothing-city',
    'canton-tower',
    'lianhua-hill-park',
    'shenzhen-civic-center',
    'ping-an-finance-centre',
  ]) {
    assert.ok(catalogueIds.has(added), `missing new place: ${added}`)
  }
  // The night-stall card is Wantong Plaza; the Zhanxi Clothing City crowd stays the city hero.
  assert.match(data, /name: 'Wantong Clothing Market'/)
  assert.match(data, /name: 'OneLink Plaza'/)
  assert.match(data, /name: 'Zhanxi Clothing City'/)
  assert.ok(
    /plazas: \['Kindo \(International\) Clothing City', 'Huimei International Clothing City'\]/.test(data),
    'Zhanxi Clothing City lists Kindo and Huimei as the plazas in its block',
  )
  assert.match(data, /id: 'wanguo-outlets'/)
  assert.match(data, /Shanghai’s flagship shopping street/)
  assert.doesNotMatch(data, /Shanghai Old Street|Huanlong|Yanyun West|Zhanxi Clothing Markets/)

  // Every place sits in the right part of the country.
  const blocks = [...data.matchAll(/id: '([a-z0-9-]+)',\s*\n\s*name: '([^']+)',\s*\n\s*area: '(shanghai|guangzhou|shenzhen)',\s*\n\s*coordinates: \[\s*([\d.]+),\s*([\d.]+)\s*\]/g)]
  assert.ok(blocks.length >= 20, `expected at least 20 places, got ${blocks.length}`)
  const bounds = {
    shanghai: { lon: [120.9, 122.1], lat: [30.6, 31.9] },
    guangzhou: { lon: [112.8, 114.1], lat: [22.5, 24.0] },
    shenzhen: { lon: [113.5, 114.5], lat: [22.3, 22.9] },
  }
  for (const [, id, name, area, lon, lat] of blocks) {
    const range = bounds[area]
    assert.ok(range, `unknown area for ${id}`)
    assert.ok(Number(lon) >= range.lon[0] && Number(lon) <= range.lon[1], `${name} longitude out of range: ${lon}`)
    assert.ok(Number(lat) >= range.lat[0] && Number(lat) <= range.lat[1], `${name} latitude out of range: ${lat}`)
  }

  // Place and city copy attributes the photographs and the corrected clock.
  assert.match(data, /corrected timestamps/)
  assert.match(data, /Photographs by Adam Ahsan/)
  assert.match(data, /id: 'the-bund'/)
  assert.match(data, /id: 'yu-garden'/)
  assert.match(data, /id: 'dafo-temple'/)
  assert.match(data, /id: 'mocape'/)
  assert.match(data, /id: 'canton-tower'/)
  assert.match(data, /id: 'apoli-itabakery'/)
  assert.doesNotMatch(data, /&apos;/)
})

test('china media maps twelve days, city photographs and places to real files', async () => {
  const media = await readFile(mediaPath, 'utf8')
  const data = await readFile(dataPath, 'utf8')

  assert.equal([...media.matchAll(/"id": "day-\d+"/g)].length, 12, 'twelve day cards')
  assert.match(media, /"hero": \{/)
  assert.match(media, /"caption": "The aquarium at the Shanghai Greenhouse Garden"/)
  assert.match(media, /"heroEnd": \{/)
  assert.match(media, /"card": \{/)
  assert.match(media, /"heroVideo": \{/)
  assert.match(media, /"src": "\/video\/travel\/china-hero\.mp4"/)
  assert.match(media, /"width": 1920/)
  assert.match(media, /"heroVideoMobile": \{/)
  assert.match(media, /"src": "\/video\/travel\/china-hero-mobile-720p\.mp4"/)
  assert.match(media, /"poster": "\/video\/travel\/china-hero-mobile-720p-poster\.webp"/)
  assert.match(media, /"leg": "shanghai"/)
  assert.match(media, /"leg": "guangzhou"/)
  assert.match(media, /"leg": "shenzhen"/)
  assert.match(media, /"cityPhotos": \{/)
  assert.match(media, /"food": \{/)
  assert.match(media, /"preview": \[/)
  assert.match(media, /"label": "Mon 23 – Tue 24 Nov"/)
  assert.match(media, /"label": "Dafo Temple"/)
  assert.match(media, /"title": "The long way home\."/)
  assert.match(media, /Museum of Contemporary Art and Urban Planning/)
  assert.doesNotMatch(media, /Gate 303/i)
  assert.doesNotMatch(media, /d12-gate/)
  assert.doesNotMatch(media, /blind-box/)
  assert.doesNotMatch(media, /twelve days, three cities/)
  assert.doesNotMatch(media, /food-uyghur|Flatbread and chilli dip/)

  // The city chapter heroes are the Zhanxi market and the museum; the table
  // opens on the bakery and swaps the flatbread photo for the berry tea stall.
  assert.match(chinaMedia.cityPhotos?.guangzhou?.caption ?? '', /Zhanxi Clothing City/)
  assert.match(chinaMedia.cityPhotos?.shenzhen?.caption ?? '', /Museum of Contemporary Art and Urban Planning/)
  assert.deepEqual(
    chinaMedia.food?.photos.map((photo) => photo.src.split('/').pop()),
    ['food-bakery', 'food-noodles', 'food-mulan', 'food-tea', 'food-seeds'],
  )
  assert.match(chinaMedia.food?.title ?? '', /Pastries/)
  assert.match(chinaMedia.food?.photos[3]?.caption ?? '', /Forest berry fruit tea/)

  const sources = [...media.matchAll(/"src": "(\/images\/travel\/china\/[a-z0-9-]+)"/g)].map((match) => match[1])
  assert.ok(sources.length >= 45, `expected at least 45 photo references, got ${sources.length}`)
  for (const source of new Set(sources)) {
    const wide = await exists(new URL(`.${source}-480.webp`, publicRoot))
    const regular = await exists(new URL(`.${source}-360.webp`, publicRoot))
    assert.ok(wide || regular, `missing generated photo variants for ${source}`)
  }
  // Every photo resolves to the variant set its placement uses: day cards,
  // food, places and the gallery strip use 360/720; the hero, card and city
  // bands are full-width and use the 480/960/1600 set.
  const defaultPhotos = [
    ...chinaMedia.days.flatMap((day) => day.photos),
    ...(chinaMedia.food?.photos ?? []),
    ...Object.values(chinaMedia.placePhotos),
    ...(chinaMedia.preview?.map((item) => item.photo) ?? []),
  ]
  const widePhotos = [
    chinaMedia.hero,
    ...(chinaMedia.heroEnd ? [chinaMedia.heroEnd] : []),
    ...(chinaMedia.card ? [chinaMedia.card] : []),
    ...Object.values(chinaMedia.cityPhotos ?? {}),
  ]
  for (const photo of defaultPhotos) {
    assert.ok(photo.alt && photo.caption, `photo ${photo.src} is missing alt/caption`)
    for (const width of [360, 720]) {
      assert.ok(
        await exists(new URL(`.${photo.src}-${width}.webp`, publicRoot)),
        `missing ${width}w variant for ${photo.src}`,
      )
    }
  }
  for (const photo of widePhotos) {
    assert.ok(photo.alt && photo.caption, `photo ${photo.src} is missing alt/caption`)
    for (const width of [480, 960, 1600]) {
      assert.ok(
        await exists(new URL(`.${photo.src}-${width}.webp`, publicRoot)),
        `missing ${width}w variant for ${photo.src}`,
      )
    }
  }

  // The hero clip plays once and settles on the still.
  const videoUrl = new URL('../public/video/travel/china-hero.mp4', import.meta.url)
  assert.ok(await exists(videoUrl), 'missing hero video asset')
  const video = await stat(videoUrl)
  assert.ok(video.size > 1_000_000, `hero video unexpectedly small: ${video.size} bytes`)
  assert.ok(video.size < 6_500_000, `hero video too heavy for a header: ${video.size} bytes`)
  // Phones get a smaller cut of the same footage and its own poster.
  const mobileVideoUrl = new URL('../public/video/travel/china-hero-mobile-720p.mp4', import.meta.url)
  assert.ok(await exists(mobileVideoUrl), 'missing mobile hero cut')
  const mobileVideo = await stat(mobileVideoUrl)
  assert.ok(mobileVideo.size > 0 && mobileVideo.size < 1_500_000, `mobile hero cut exceeds its size budget: ${mobileVideo.size} bytes`)
  const mobilePosterUrl = new URL('../public/video/travel/china-hero-mobile-720p-poster.webp', import.meta.url)
  assert.ok(await exists(mobilePosterUrl), 'missing mobile hero poster')
  const posterMeta = await sharp(fileURLToPath(mobilePosterUrl)).metadata()
  assert.equal(posterMeta.format, 'webp')
  assert.equal(posterMeta.width, 960)
  assert.equal(posterMeta.exif, undefined)
  assert.equal(posterMeta.icc, undefined)
  const videoFiles = (await readdir(new URL('../public/video/travel/', import.meta.url))).filter((file) => file.endsWith('.mp4')).sort()
  const placeVideos = Object.entries(chinaMedia.placeVideos ?? {})
  assert.deepEqual(placeVideos.map(([placeId]) => placeId).sort(), [
    'huaihai-road',
    'shanghai-greenhouse-garden',
    'the-bund',
    'wukang-mansion',
    'yuyuan-bazaar',
  ])
  for (const [placeId, src] of placeVideos) {
    assert.ok(chinaMedia.placePhotos[placeId], `missing fallback photo for ${placeId}`)
    const clip = await stat(new URL(`../public${src}`, import.meta.url))
    assert.ok(clip.size > 0 && clip.size < 1_500_000, `place video exceeds its size budget: ${src}`)
  }
  assert.deepEqual(videoFiles, [
    'china-hero-mobile-720p.mp4',
    'china-hero.mp4',
    ...placeVideos.map(([, src]) => src.split('/').at(-1)),
  ].sort(), 'only referenced hero and place clips ship')

  // Place keys correspond to real places, and every chapter place has one.
  const dataIds = new Set([...data.matchAll(/id: '([a-z0-9-]+)'/g)].map((match) => match[1]))
  const placeBlock = media.match(/"placePhotos": \{([\s\S]*?)\n  \}/)?.[1] ?? ''
  const placeIds = [...placeBlock.matchAll(/^\s{4}"([a-z0-9-]+)":/gm)].map((match) => match[1])
  assert.equal(placeIds.length, 27, 'twenty-seven place photographs')
  for (const placeId of placeIds) {
    assert.ok(dataIds.has(placeId), `unknown place id in media map: ${placeId}`)
  }

  // Every day has photos except the closing day, which is a text-only epilogue.
  const emptyDays = chinaMedia.days.filter((day) => day.photos.length === 0)
  assert.equal(emptyDays.length, 1, 'expected one text-only closing day')
  assert.equal(emptyDays[0].id, 'day-05', 'the closing day is the travel-home day')
  for (const day of chinaMedia.days) {
    assert.ok(day.note && day.note.length > 30, `${day.id} is missing its day note`)
    if (day.id === 'day-05') continue
    assert.ok(day.photos.length > 0, `${day.id} has no photos`)
  }
})

test('china photos ship without camera, location or colour metadata', async () => {
  const directory = new URL('../public/images/travel/china/', import.meta.url)
  const files = (await readdir(directory)).filter((file) => file.endsWith('.webp'))
  assert.ok(files.length >= 90, `expected at least 90 generated photos, got ${files.length}`)
  for (const file of files) {
    const metadata = await sharp(fileURLToPath(new URL(file, directory))).metadata()
    assert.equal(metadata.exif, undefined, `${file} carries EXIF`)
    assert.equal(metadata.icc, undefined, `${file} carries an ICC profile`)
    assert.equal(metadata.xmp, undefined, `${file} carries XMP`)
    assert.equal(metadata.iptc, undefined, `${file} carries IPTC`)
  }
})

test('the china route layout is wired into the trip route, media registry and sitemap data', async () => {
  const [component, hero, places, page, travel, registry, layout, css, index, home] = await Promise.all([
    readFile(componentPath, 'utf8'),
    readFile(heroComponentPath, 'utf8'),
    readFile(new URL('../src/components/travel/ChinaPlaceVideo.tsx', import.meta.url), 'utf8'),
    readFile(tripPagePath, 'utf8'),
    readFile(travelLibPath, 'utf8'),
    readFile(mediaRegistryPath, 'utf8'),
    readFile(travelLayoutPath, 'utf8'),
    readFile(cssPath, 'utf8'),
    readFile(new URL('../src/app/travel/page.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/app/page.tsx', import.meta.url), 'utf8'),
  ])

  assert.match(component, /cn-hero/)
  assert.match(component, /ChinaHeroMedia/)
  assert.match(component, /media\.heroEnd/)
  assert.match(component, /cn-chapter-intro/)
  assert.match(component, /cn-chapter-local/)
  assert.match(component, /cn-place-grid/)
  assert.match(component, /cn-place-plazas/)
  assert.match(component, /place\.plazas/)
  assert.match(component, /media\.cityPhotos/)
  assert.match(component, /media\.food/)
  // Places are a plain photo index now — names and notes only, no map links.
  assert.doesNotMatch(component, /googleMapsPlaceUrl|cn-place-link|cn-place-map|Open .* in Google Maps|target="_blank"/)
  assert.doesNotMatch(component, /<dt>Traveller<\/dt>/, 'the Traveller row is gone from the trip record')
  assert.match(component, /<dt>Route<\/dt>/)
  assert.match(component, /trip\.photoCount/)
  assert.match(component, /trip\.railKm/)

  // The page is a city-by-city catalogue: the standalone days chapter and the
  // in-chapter day-by-day lists are gone; the table moves up to 02.
  assert.match(component, /label="01 \/ The places"/)
  assert.equal([...component.matchAll(/<ChinaPlaces>/g)].length, 1, 'one places section')
  assert.match(places, /id="places"/)
  assert.doesNotMatch(component, /Arrived|First stop|Last stop|cn-leg-list|04 \/ The places|The route/)
  assert.doesNotMatch(component, /media\.days|cn-day|The days|Day by day|dayNumber/, 'the page is no longer day by day')
  assert.doesNotMatch(
    component,
    /02 \/ The days|03 \/ The table|cn-days|id="days"|The days, in order/,
    'the standalone days chapter is gone',
  )
  assert.match(component, /chapter\.placeIds\.map/)
  assert.match(component, /label="02 \/ The table"/)
  assert.doesNotMatch(component, /0[3-9] \/ The/, 'the page ends at section 02')
  assert.ok(component.indexOf('01 / The places') < component.indexOf('02 / The table'), 'places come before the table')
  for (const leg of chinaTrip.legs ?? []) {
    assert.deepEqual(Object.keys(leg).sort(), ['city', 'id', 'localName'], 'legs no longer carry transport notes')
  }
  assert.doesNotMatch(css, /\.cn-leg|\.cn-route|\.cn-chapter-head/)

  // The wordmark plays a one-time seal-to-wordmark intro, then stays still.
  assert.match(component, /cn-hero-word/)
  assert.match(css, /\.cn-hero h1::before/)
  assert.match(css, /@keyframes cn-cn-in/)
  assert.match(css, /@keyframes cn-word-in/)
  assert.match(css, /@keyframes cn-dot-in/)
  assert.match(css, /\.cn-hero h1::before\s*\{\s*content: none;/)
  assert.match(css, /\.cn-hero-word,\s*\.cn-hero-dot\s*\{\s*animation: none;/)

  // Phones keep the full-bleed overlay hero: the same wide clip plays behind
  // the wordmark (cover-cropped) and settles on its last frame as the still.
  const mobileCss = css.slice(css.indexOf('@media (max-width: 640px)'))
  assert.match(mobileCss, /\.cn-hero\s*\{\s*min-height: clamp\(560px, 82vh, 760px\);/)
  assert.doesNotMatch(mobileCss, /\.cn-hero-video\s*\{\s*display: none;/)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\.cn-hero-video\s*\{\s*display: none;/)
  assert.doesNotMatch(css, /display: contents/)
  assert.doesNotMatch(mobileCss, /aspect-ratio/)

  // The hero clip plays once and settles into a still instead of looping.
  assert.match(hero, /cn-hero-video/)
  assert.match(hero, /cn-hero-still/)
  assert.match(hero, /element\.play\(\)/)
  assert.match(hero, /IntersectionObserver/)
  assert.match(hero, /onEnded/)
  assert.match(hero, /is-ended/)
  assert.match(hero, /endPhoto/)
  assert.doesNotMatch(hero, /\bloop\b/)
  assert.match(hero, /use client/)
  assert.match(hero, /matchMedia\('\(max-width: 640px\)'\)/)
  assert.match(hero, /mobileVideo/)
  assert.match(hero, /prefers-reduced-motion/)
  assert.match(hero, /element\.src = source/)
  assert.match(component, /mobileVideo=\{media\.heroVideoMobile\}/)

  assert.match(page, /ChinaTrip/)
  assert.match(page, /trip\.layout === 'route'/)
  assert.match(travel, /chinaTrip/)
  assert.match(travel, /trips: Trip\[\] = \[almatyTrip, newYorkTrip, chinaTrip\]/)
  assert.match(registry, /chinaMedia/)
  assert.match(layout, /china\.css/)
  // Both trip cards prefer the dedicated 4:3 thumbnail when a trip provides one.
  assert.match(index, /media\?\.card \?\? media\?\.hero/)
  assert.match(home, /media\?\.card \?\? media\?\.hero/)

  assert.match(css, /\.travel-page--china/)
  assert.match(css, /\.cn-hero/)
  assert.match(css, /\.cn-hero-video/)
  assert.match(css, /\.cn-chapter-intro/)
  assert.match(css, /\.cn-chapter-local/)
  assert.match(css, /\.cn-subhead/)
  assert.match(css, /\.cn-place-grid/)
  assert.match(css, /\.cn-place-figure/)
  assert.match(css, /\.cn-place-plazas/)
  assert.match(css, /\.cn-food-grid/)
  // Place photos are full-width 4:3 tiles; the day-by-day styles are gone.
  assert.match(css, /\.cn-place-figure img\s*\{[^}]*width: 100%;[^}]*aspect-ratio: 4 \/ 3;/)
  assert.doesNotMatch(css, /\.cn-place-link|\.cn-place-map|\.cn-place-thumb|\.cn-day|\.cn-days\b|#days\b/)
  assert.doesNotMatch(component, /cn-numbers|#numbers|The trip, in numbers/)
  assert.doesNotMatch(css, /cn-number|#numbers/)
  assert.match(css, /prefers-reduced-motion/)
  assert.match(css, /body:has\(\.studio-page\.travel-page--china\) \.mobile-container \.mobile-menu-index/)
})

test('china page metadata and link-out assumptions hold', async () => {
  const [data, page, index] = await Promise.all([
    readFile(dataPath, 'utf8'),
    readFile(tripPagePath, 'utf8'),
    readFile(new URL('../src/app/travel/page.tsx', import.meta.url), 'utf8'),
  ])
  assert.match(data, /flag: '\/icons\/flags\/china\.svg'/)
  assert.ok(await exists(new URL('../public/icons/flags/china.svg', import.meta.url)), 'missing China flag asset')
  assert.match(index, /Shanghai, Guangzhou and Shenzhen/)
  assert.match(page, /generateStaticParams/)
  assert.match(page, /generateMetadata/)
  assert.match(page, /createTravelGraph/)

  const presentation = getSignalSweepPresentation('/travel/china')
  assert.equal(presentation.label, 'China')
  assert.equal(presentation.theme.background, '#b7341f')
})
