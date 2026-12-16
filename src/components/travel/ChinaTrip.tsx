import type { ReactNode } from 'react'
import Link from 'next/link'
import ChinaHeroMedia from '@/components/travel/ChinaHeroMedia'
import TravelImage from '@/components/travel/TravelImage'
import { getTripStats, googleMapsPlaceUrl, trips } from '@/lib/travel'
import type { Trip, TripMedia } from '@/lib/travel/types'

interface ChinaTripProps {
  trip: Trip
  media: TripMedia
  graph: string
}

function Ticker({ items }: { items: string[] }) {
  const doubled = [...items, ...items]

  return (
    <div className="cn-ticker" aria-label="Trip at a glance">
      <div className="cn-ticker-track">
        {doubled.map((item, index) => (
          <span className="cn-ticker-item" key={`${item}-${index}`} aria-hidden={index >= items.length}>
            {item}
            <span className="cn-ticker-dot" aria-hidden="true">◆</span>
          </span>
        ))}
      </div>
    </div>
  )
}

function SectionHead({
  label,
  title,
  note,
  id,
}: {
  label: string
  title: string
  note?: ReactNode
  id?: string
}) {
  return (
    <header className="cn-section-head">
      <div>
        <p className="studio-label">{label}</p>
        <h2 id={id}>{title}</h2>
      </div>
      {note && <p className="cn-section-note">{note}</p>}
    </header>
  )
}

export default function ChinaTrip({ trip, media, graph }: ChinaTripProps) {
  const stats = getTripStats(trip)
  const nights = stats.days - 1
  const legs = trip.legs ?? []
  const otherTrips = trips.filter((item) => item.slug !== trip.slug)
  const cityByLeg = new Map(legs.map((leg) => [leg.id, leg]))

  const placeOrder = new Map<string, number>()
  let placeCounter = 0
  for (const chapter of trip.chapters) {
    for (const placeId of chapter.placeIds) {
      if (!trip.places.some((place) => place.id === placeId)) continue
      placeCounter += 1
      placeOrder.set(placeId, placeCounter)
    }
  }
  const placeNumber = (placeId: string) => String(placeOrder.get(placeId) ?? 0).padStart(2, '0')

  const tickerItems = [
    `${stats.days} days`,
    `${nights} nights`,
    `${legs.length} cities`,
    `${stats.places} places`,
    ...(trip.railKm ? [`${trip.railKm.toLocaleString('en-US')} km by rail`] : []),
    ...(trip.photoCount ? [`${trip.photoCount.toLocaleString('en-US')} files`] : []),
  ]

  const facts = [
    { value: String(stats.days), label: 'days' },
    { value: String(nights), label: 'nights' },
    { value: String(legs.length), label: 'cities' },
    { value: String(stats.places), label: 'places logged' },
    ...(trip.railKm ? [{ value: trip.railKm.toLocaleString('en-US'), label: 'km by high-speed rail' }] : []),
    ...(trip.photoCount ? [{ value: trip.photoCount.toLocaleString('en-US'), label: 'photographs and videos' }] : []),
  ]

  return (
    <div className="studio-page travel-page travel-page--china china-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph }} />

      <article>
        <header className="cn-hero" aria-labelledby="china-title">
          <figure className="cn-hero-media">
            <ChinaHeroMedia photo={media.hero} endPhoto={media.heroEnd} video={media.heroVideo} />
            <figcaption>
              {media.hero.caption} · {media.heroVideo ? 'footage' : 'photograph'} by Adam Ahsan
            </figcaption>
          </figure>

          <div className="cn-hero-copy">
            <div className="cn-hero-top">
              <p className="studio-label cn-kicker">
                <Link href="/travel">Travel</Link>
                <span aria-hidden="true">/</span>
                <span>China</span>
              </p>
              <p className="cn-stamp">
                <span
                  className="travel-flag"
                  role="img"
                  aria-label={`Flag of ${trip.country}`}
                  style={{ backgroundImage: `url(${trip.flag})` }}
                />
                <span>中国</span>
                <span>{trip.dates.label}</span>
              </p>
            </div>

            <div className="cn-hero-main">
              <h1 id="china-title">
                <span className="cn-hero-word">
                  China<span className="cn-hero-dot">.</span>
                </span>
              </h1>
              <p className="cn-hero-lede">{trip.headline}</p>
              <p className="cn-hero-meta">{trip.routeLabel}</p>
            </div>
          </div>
        </header>

        <Ticker items={tickerItems} />

        <section className="cn-intro" aria-label="Trip summary">
          <div className="cn-intro-copy">
            <p className="studio-label">The trip</p>
            <h2>{trip.name} in one pass.</h2>
            <div className="cn-intro-body">
              {trip.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </div>

          <aside className="cn-pass" aria-label="Trip record">
            <div className="cn-pass-head">
              <span>Trip record</span>
              <span>CN / 01</span>
            </div>
            <dl className="cn-pass-rows">
              <div><dt>Traveller</dt><dd>Adam Ahsan</dd></div>
              <div><dt>Route</dt><dd>{trip.routeLabel}</dd></div>
              <div><dt>Dates</dt><dd>{trip.dates.label}</dd></div>
              <div><dt>Nights</dt><dd>{nights} across {legs.length} cities</dd></div>
              {trip.railKm ? <div><dt>By rail</dt><dd>{trip.railKm.toLocaleString('en-US')} km</dd></div> : null}
              {trip.photoCount ? <div><dt>Camera roll</dt><dd>{trip.photoCount.toLocaleString('en-US')} files</dd></div> : null}
            </dl>
            <div className="cn-pass-foot">
              <span className="cn-barcode" aria-hidden="true" />
              <span>{legs.map((leg) => leg.city).join(' · ')}</span>
            </div>
          </aside>
        </section>

        <section className="cn-route" id="route" aria-labelledby="route-title">
          <SectionHead
            label="01 / The route"
            title="Three cities, north to south."
            note="The trip moved in one direction: Shanghai first, then the high-speed line south to Guangzhou, and a short hop to Shenzhen before the flight home."
            id="route-title"
          />

          <ol className="cn-leg-list">
            {legs.map((leg, index) => {
              const photo = media.cityPhotos?.[leg.id]
              return (
                <li className="cn-leg" key={leg.id}>
                  <div className="cn-leg-copy">
                    <div className="cn-leg-top">
                      <span className="cn-leg-num">{String(index + 1).padStart(2, '0')}</span>
                      <p className="studio-label">{index === 0 ? 'First stop' : index === legs.length - 1 ? 'Last stop' : 'Next stop'}</p>
                    </div>
                    <h3>
                      {leg.city}
                      <span className="cn-leg-local" aria-hidden="true">{leg.localName}</span>
                    </h3>
                    <dl className="cn-leg-facts">
                      <div><dt>Dates</dt><dd>{leg.dates}</dd></div>
                      <div><dt>Nights</dt><dd>{leg.nights}</dd></div>
                    </dl>
                    <div className="cn-leg-transport">
                      <p><span>Arrived</span>{leg.arrival}</p>
                      {leg.rail && <p><span>Left</span>{leg.rail}</p>}
                    </div>
                    <ul className="cn-leg-highlights">
                      {leg.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                    </ul>
                  </div>
                  {photo && (
                    <figure className="cn-leg-media">
                      <TravelImage photo={photo} wide sizes="(max-width: 1000px) 100vw, 48vw" />
                      <figcaption>{photo.caption}</figcaption>
                    </figure>
                  )}
                </li>
              )
            })}
          </ol>
        </section>

        <section className="cn-days" id="days" aria-labelledby="days-title">
          <SectionHead
            label="02 / The days"
            title="The days, in order."
            note="From the first airport breakfast to the red-eye home: notes and places from the camera roll, day by day."
            id="days-title"
          />

          <ol className="cn-day-list">
            {media.days.map((day, index) => {
              const city = day.leg ? cityByLeg.get(day.leg) : undefined
              return (
                <li className="cn-day" key={day.id}>
                  <div className="cn-day-rail">
                    <span className="cn-day-num">{String(index + 1).padStart(2, '0')}</span>
                    <span className="cn-day-date">{day.label}</span>
                    {city && <span className="cn-day-city">{city.city}</span>}
                  </div>
                  <div className="cn-day-body">
                    <div className="cn-day-head">
                      <h3>{day.title}</h3>
                      <p>{day.summary}</p>
                    </div>

                    {day.photos.length > 0 && (
                      <div className={`cn-day-photos cn-day-photos--${day.photos.length}`}>
                        {day.photos.map((photo) => (
                          <figure className="cn-day-photo" key={photo.src}>
                            <TravelImage photo={photo} sizes="(max-width: 1000px) 90vw, 30vw" />
                            <figcaption>{photo.caption}</figcaption>
                          </figure>
                        ))}
                      </div>
                    )}

                    {day.note && <p className="cn-day-note">{day.note}</p>}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>

        {media.food && (
          <section className="cn-food" id="food" aria-labelledby="food-title">
            <SectionHead
              label="03 / The table"
              title={media.food.title}
              note={media.food.body}
              id="food-title"
            />
            <div className={`cn-food-grid cn-food-grid--${media.food.photos.length}`}>
              {media.food.photos.map((photo) => (
                <figure className="cn-food-photo" key={photo.src}>
                  <TravelImage photo={photo} sizes="(max-width: 640px) 90vw, (max-width: 1000px) 45vw, 28vw" />
                  <figcaption>{photo.caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className="cn-places" id="places" aria-labelledby="places-title">
          <SectionHead
            label="04 / The places"
            title="Where the days went."
            note={`${stats.places} places, grouped by city: the streets, gardens, towers and halls the days were built around.`}
            id="places-title"
          />

          {trip.chapters.map((chapter) => (
            <div className="cn-chapter" key={chapter.id}>
              <div className="cn-chapter-head">
                <p className="studio-label">{chapter.label}</p>
                <h3>{chapter.title}</h3>
                <p>{chapter.description}</p>
              </div>
              <ul className="cn-place-grid">
                {chapter.placeIds.map((placeId) => {
                  const place = trip.places.find((item) => item.id === placeId)
                  if (!place) return null
                  const photo = media.placePhotos[place.id]
                  return (
                    <li className="cn-place" key={place.id}>
                      <a
                        className="cn-place-link"
                        href={googleMapsPlaceUrl(place, trip)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${place.name} in Google Maps`}
                      >
                        <span className="cn-place-thumb">
                          {photo ? (
                            <TravelImage photo={photo} sizes="(max-width: 640px) 45vw, 180px" />
                          ) : (
                            <span className="cn-place-fallback" aria-hidden="true" />
                          )}
                          <span className="cn-place-index">{placeNumber(place.id)}</span>
                        </span>
                        <span className="cn-place-copy">
                          <h4>{place.name}</h4>
                          <p>{place.note}</p>
                          <span className="cn-place-map">Map <span aria-hidden="true">↗</span></span>
                        </span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </section>

        <section className="cn-numbers" id="numbers" aria-labelledby="numbers-title">
          <div className="cn-numbers-head">
            <div>
              <p className="studio-label">05 / The numbers</p>
              <h2 id="numbers-title">The trip, in numbers.</h2>
              <p className="cn-numbers-lede">
                A long way south and back: {legs.length} cities, {nights} nights, and one camera roll.
              </p>
            </div>
            <dl className="cn-number-ledger">
              {facts.map((fact, index) => (
                <div className="cn-number-row" key={fact.label}>
                  <dt>
                    <span className="cn-number-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                    {fact.label}
                  </dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <nav className="cn-next" aria-label="Keep exploring">
          <div>
            <p className="studio-label">Next</p>
            <h2>More trips.</h2>
          </div>
          <div className="cn-next-links">
            {otherTrips.map((item) => (
              <Link href={`/travel/${item.slug}`} key={item.slug}>
                {item.name}, {item.country}
              </Link>
            ))}
            <Link href="/travel">All travel</Link>
            <Link href="/about">About Adam</Link>
          </div>
        </nav>
      </article>
    </div>
  )
}
