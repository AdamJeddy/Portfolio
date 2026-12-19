import type { ReactNode } from 'react'
import Link from 'next/link'
import ChinaHeroMedia from '@/components/travel/ChinaHeroMedia'
import TravelImage from '@/components/travel/TravelImage'
import { getTripStats, trips } from '@/lib/travel'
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

  // Day numbers stay global (01–12) even though the days are read per city.
  const dayNumber = new Map(media.days.map((day, index) => [day.id, index + 1]))

  const tickerItems = [
    `${stats.days} days`,
    `${nights} nights`,
    `${legs.length} cities`,
    `${stats.places} places`,
    ...(trip.railKm ? [`${trip.railKm.toLocaleString('en-US')} km by rail`] : []),
    ...(trip.photoCount ? [`${trip.photoCount.toLocaleString('en-US')} files`] : []),
  ]

  return (
    <div className="studio-page travel-page travel-page--china china-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph }} />

      <article>
        <header className="cn-hero" aria-labelledby="china-title">
          <figure className="cn-hero-media">
            <ChinaHeroMedia
              photo={media.hero}
              endPhoto={media.heroEnd}
              video={media.heroVideo}
              mobileVideo={media.heroVideoMobile}
            />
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

        <section className="cn-places" id="places" aria-labelledby="places-title">
          <SectionHead
            label="01 / The places"
            title="Three cities, north to south."
            note="First Shanghai then a high speed line south to Guangzhou and a short hop to Shenzhen grouped by city."
            id="places-title"
          />

          {trip.chapters.map((chapter) => {
            const leg = cityByLeg.get(chapter.id)
            const cityPhoto = media.cityPhotos?.[chapter.id]
            // The days belong to the city they were spent in; their numbers
            // stay global (01–12) so the trip still reads in order.
            const cityDays = media.days.filter((day) => day.leg === chapter.id)
            return (
              <div className="cn-chapter" key={chapter.id}>
                <div className="cn-chapter-intro">
                  <div className="cn-chapter-copy">
                    <p className="studio-label">{chapter.label}</p>
                    <h3>
                      {leg?.city ?? chapter.title}
                      {leg?.localName && (
                        <span className="cn-chapter-local" lang="zh-Hans">{leg.localName}</span>
                      )}
                    </h3>
                    <p className="cn-chapter-tagline">{chapter.title}</p>
                    <p className="cn-chapter-desc">{chapter.description}</p>
                  </div>
                  {cityPhoto && (
                    <figure className="cn-chapter-media">
                      <TravelImage photo={cityPhoto} wide sizes="(max-width: 1000px) 100vw, 50vw" />
                      <figcaption>{cityPhoto.caption}</figcaption>
                    </figure>
                  )}
                </div>

                <div className="cn-chapter-places">
                  <div className="cn-subhead">
                    <p className="studio-label">The places</p>
                    <p className="cn-subhead-meta">{chapter.placeIds.length} places</p>
                  </div>
                  <ul className="cn-place-grid">
                    {chapter.placeIds.map((placeId) => {
                      const place = trip.places.find((item) => item.id === placeId)
                      if (!place) return null
                      const photo = media.placePhotos[place.id]
                      return (
                        <li className="cn-place" key={place.id}>
                          <div className="cn-place-figure">
                            {photo ? (
                              <TravelImage
                                photo={photo}
                                sizes="(max-width: 640px) 92vw, (max-width: 1100px) 46vw, 30vw"
                              />
                            ) : (
                              <span className="cn-place-fallback" aria-hidden="true" />
                            )}
                            <span className="cn-place-index">{placeNumber(place.id)}</span>
                          </div>
                          <div className="cn-place-copy">
                            <h4>{place.name}</h4>
                            <p>{place.note}</p>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </div>

                {cityDays.length > 0 && (
                  <div className="cn-chapter-days">
                    <div className="cn-subhead">
                      <p className="studio-label">The days</p>
                      <p className="cn-subhead-meta">Day by day</p>
                    </div>
                    <ol className="cn-day-list">
                      {cityDays.map((day) => {
                        const number = String(dayNumber.get(day.id) ?? 0).padStart(2, '0')
                        return (
                          <li className="cn-day" key={day.id}>
                            <div className="cn-day-rail">
                              <span className="cn-day-num">{number}</span>
                              <span className="cn-day-date">{day.label}</span>
                            </div>
                            <div className="cn-day-head">
                              <h4>{day.title}</h4>
                              <p>{day.summary}</p>
                            </div>

                            {day.photos.length > 0 && (
                              <div className={`cn-day-photos cn-day-photos--${day.photos.length}`}>
                                {day.photos.map((photo) => (
                                  <figure className="cn-day-photo" key={photo.src}>
                                    <TravelImage
                                      photo={photo}
                                      sizes={
                                        day.photos.length === 2
                                          ? '(max-width: 640px) 92vw, 46vw'
                                          : '(max-width: 640px) 92vw, 31vw'
                                      }
                                    />
                                    <figcaption>{photo.caption}</figcaption>
                                  </figure>
                                ))}
                              </div>
                            )}

                            {day.note && <p className="cn-day-note">{day.note}</p>}
                          </li>
                        )
                      })}
                    </ol>
                  </div>
                )}
              </div>
            )
          })}
        </section>

        {media.food && (
          <section className="cn-food" id="food" aria-labelledby="food-title">
            <SectionHead
              label="02 / The table"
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
