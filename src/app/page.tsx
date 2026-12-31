import Image from 'next/image'
import Link from 'next/link'
import SignalMotion from '@/components/SignalMotion'
import TravelImage from '@/components/travel/TravelImage'
import { createPageMetadata } from '@/lib/metadata'
import { createSiteGraph, serializeJsonLd } from '@/lib/schema'
import { homepageProjects } from '@/lib/homepage-projects'
import { posts } from '@/lib/posts'
import { getProjectBySlug } from '@/lib/projects'
import { PERSON_NAME, SITE_DESCRIPTION } from '@/lib/site'
import { trips } from '@/lib/travel'
import { getTripMedia } from '@/lib/travel/media'
import './signal.css'

export const metadata = createPageMetadata({
  path: '/',
  title: `${PERSON_NAME} — bruh.ae`,
  description: SITE_DESCRIPTION,
  absoluteTitle: true,
})

const siteJsonLd = serializeJsonLd(createSiteGraph())

function Arrow({ light = false }: { light?: boolean }) {
  return <Image className={light ? 'signal-arrow signal-arrow-light' : 'signal-arrow'} src="/icons/arrow-up-right.svg" alt="" width={24} height={24} />
}

export default function Home() {
  return (
    <div className="signal-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: siteJsonLd }} />
      <SignalMotion />
      <a className="signal-skip" href="#selected-work">Skip to selected work</a>
      <section className="signal-hero" aria-labelledby="signal-title">
        <h1 id="signal-title" className="signal-hero-title"><span>A slice of my life.</span></h1>
        <div className="signal-intro">
          <div className="signal-identity">
            <p><Link href="/about">{PERSON_NAME}</Link></p>
            <span className="signal-label">Dubai, UAE</span>
          </div>
          <div className="signal-intro-copy">
            <p>Pieces of my life, in public.</p>
            <a className="signal-link" href="#selected-work">See what I am building <Arrow /></a>
          </div>
        </div>
      </section>
      <div id="selected-work" className="signal-work" aria-label="Selected work" tabIndex={-1}>
        {homepageProjects.map((feature, index) => {
          const project = getProjectBySlug(feature.slug)
          if (!project) return null
          return (
            <section className={`signal-project signal-project-${feature.slug}`} key={feature.slug} aria-labelledby={`title-${feature.slug}`}>
              <div className="signal-project-copy">
                <div className="signal-project-label">
                  <p className="signal-label">{feature.label}</p>
                  {'brand' in feature && <Image className="signal-project-brand" src={feature.brand.src} alt={feature.brand.alt} width={feature.brand.width} height={feature.brand.height} unoptimized />}
                </div>
                <h2 id={`title-${feature.slug}`}><Link href={`/projects/${project.slug}`}>{project.title}</Link></h2>
                <p className="signal-project-summary">{feature.summary}</p>
                <Link className="signal-link" href={`/projects/${project.slug}`}>View project <Arrow light={feature.slug === 'qeemat'} /></Link>
              </div>
              <figure className="signal-project-visual">
                <div className="signal-image-frame">
                  <picture>
                    {'mobile' in feature && <source media="(max-width: 768px)" srcSet={feature.mobile.src} width={feature.mobile.width} height={feature.mobile.height} />}
                    <Image src={feature.src} alt={feature.alt} width={feature.width} height={feature.height} unoptimized priority={index === 0} sizes="(max-width: 768px) 90vw, 58vw" />
                  </picture>
                </div>
                <figcaption className="signal-label">{feature.caption}</figcaption>
              </figure>
            </section>
          )
        })}
      </div>
      <section className="signal-writing signal-section" aria-labelledby="writing-title">
        <div className="signal-section-label"><p className="signal-label">Commentary</p><Link className="signal-label" href="/writing">All commentary <Arrow /></Link></div>
        <h2 id="writing-title">Thinking out loud.</h2>
        <ol>
          {posts.slice(0, 3).map(post => (
            <li key={post.slug}><Link href={`/writing/${post.slug}`} data-sweep-label={post.title}><h3>{post.title}</h3><Arrow /></Link></li>
          ))}
        </ol>
      </section>
      <section className="signal-travel signal-section" aria-labelledby="travel-title">
        <div className="signal-section-label">
          <p className="signal-label">Travel</p>
          <Link className="signal-label" href="/travel">All trips <Arrow light /></Link>
        </div>
        <h2 id="travel-title">Places I&apos;ve been.</h2>
        <ol className="signal-trip-list">
          {trips.map((trip) => {
            const media = getTripMedia(trip.slug)
            const cardPhoto = media?.card ?? media?.hero
            return (
              <li key={trip.slug}>
                <Link className="signal-trip" href={`/travel/${trip.slug}`}>
                  <div className="signal-trip-copy">
                    <p className="signal-label">{trip.dates.label} · {trip.country}</p>
                    <h3>{trip.name}</h3>
                    <p>{trip.summary}</p>
                    <span className="signal-trip-open signal-label">Open the trip <Arrow light /></span>
                  </div>
                  {cardPhoto && (
                    <figure className="signal-trip-media">
                      <TravelImage photo={cardPhoto} wide sizes="(max-width: 768px) 100vw, 26vw" />
                    </figure>
                  )}
                </Link>
              </li>
            )
          })}
        </ol>
      </section>
      <section className="signal-contact signal-section" aria-labelledby="contact-title">
        <div className="signal-section-label"><p className="signal-label">Contact</p><Link className="signal-label" href="/about">A little about me <Arrow /></Link></div>
        <h2 id="contact-title">What&apos;s next?<br /><Link href="/contact">Let&apos;s talk.<Arrow /></Link></h2>
      </section>
    </div>
  )
}
