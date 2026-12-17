import Link from 'next/link'
import TravelImage from '@/components/travel/TravelImage'
import { createPageMetadata } from '@/lib/metadata'
import { serializeJsonLd } from '@/lib/schema'
import { formatTripDate, getTripStats, trips } from '@/lib/travel'
import { getTripMedia } from '@/lib/travel/media'
import { createTravelIndexGraph } from '@/lib/travel-schema'

export const metadata = createPageMetadata({
  path: '/travel',
  title: 'Travel notes: places I\'ve been | Adam Ahsan',
  absoluteTitle: true,
  description:
    'A travel notebook for the places I go: photographs, notes, and the small details that hold a trip together. A week in Almaty, five days in New York City for NRF\'s Big Show, and thirteen days across Shanghai, Guangzhou and Shenzhen.',
})

const graph = serializeJsonLd(createTravelIndexGraph(trips))

const galleries = trips.flatMap((trip) => {
  const preview = getTripMedia(trip.slug)?.preview ?? []
  return preview.length > 0 ? [{ trip, preview }] : []
})

export default function TravelIndex() {
  return (
    <div className="studio-page travel-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph }} />

      <section className="travel-index-hero" aria-labelledby="travel-title">
        <div>
          <p className="studio-label">Travel / Field notes</p>
          <h1 id="travel-title">Places I&apos;ve been.</h1>
        </div>
        <p>
          A travel notebook for the places I go: photographs, notes, and the small details
          that hold a trip together.
        </p>
      </section>

      <section className="travel-index-list" aria-labelledby="travel-list-title">
        <p className="studio-label" id="travel-list-title">
          Trips
        </p>
        {trips.map((trip) => {
          const stats = getTripStats(trip)
          const media = getTripMedia(trip.slug)
          const cardPhoto = media?.card ?? media?.hero
          const tripHref = `/travel/${trip.slug}`

          return (
            <article className="travel-card" key={trip.slug}>
              <div>
                <p className="studio-label">
                  <span
                    className="travel-flag"
                    role="img"
                    aria-label={`Flag of ${trip.country}`}
                    style={{ backgroundImage: `url(${trip.flag})` }}
                  />{' '}
                  {trip.country}
                </p>
                <h2>
                  <Link href={tripHref}>{trip.name}</Link>
                </h2>
                <p className="travel-card-summary">
                  {trip.dates.label} · {trip.summary}
                </p>
                <p className="travel-card-stats">
                  <span>{stats.days} days</span>
                  <span>{stats.places} places</span>
                </p>
                <p className="travel-card-stats">
                  <span>Last updated {formatTripDate(trip.updatedAt)}</span>
                </p>
              </div>
              {cardPhoto && (
                <figure className="travel-card-media">
                  <Link className="travel-card-media-link" href={tripHref} aria-label={`Open ${trip.name}`}>
                    <TravelImage
                      photo={cardPhoto}
                      priority
                      sizes="(max-width: 1000px) 100vw, 420px"
                    />
                  </Link>
                  <figcaption>{cardPhoto.caption}</figcaption>
                </figure>
              )}
            </article>
          )
        })}

        {galleries.map(({ trip: galleryTrip, preview }) => (
          <div className="travel-index-frames" key={galleryTrip.slug}>
            <div className="travel-index-frames-head">
              <p className="studio-label">From {galleryTrip.name}</p>
              <span className="travel-index-frames-hint" aria-hidden="true">Swipe →</span>
            </div>
            <div className="travel-index-frame-grid" aria-label={`Photos from ${galleryTrip.name}`}>
              {preview.map((item) => (
                <Link className="travel-index-frame" href={`/travel/${galleryTrip.slug}`} key={item.label}>
                  <TravelImage
                    photo={item.photo}
                    sizes="(max-width: 640px) 78vw, (max-width: 1000px) 33vw, 420px"
                  />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>

      <p className="travel-index-note">
        More trips as I travel. Places and notes come from my saved lists.
      </p>
    </div>
  )
}
