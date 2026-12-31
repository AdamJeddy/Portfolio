import Image from 'next/image'
import Link from 'next/link'
import type { ProjectItem } from '@/lib/projects'
import {
  laylaEditorialHero,
  laylaProductFlow,
  laylaReportedImpact,
  laylaRetailWorldHonors,
} from '@/lib/layla-showcase'
import LaylaExperience from './LaylaExperience'
import styles from './LaylaShowcase.module.css'
import KeepExploring from './KeepExploring'

interface LaylaShowcaseProps {
  project: ProjectItem
}

function ExternalArrow() {
  return <span aria-hidden="true">↗</span>
}

export default function LaylaShowcase({ project }: LaylaShowcaseProps) {
  const appStoreLink = project.links.find((link) => link.label.includes('App Store'))
  const googlePlayLink = project.links.find((link) => link.label.includes('Google Play'))
  const launchStoryLink = project.links.find((link) => link.label.includes('launch story'))

  return (
    <article className={`${styles.showcase} layla-showcase`}>
      <section className={styles.hero} aria-labelledby="layla-title">
        <div className={styles.heroTopline}>
          <Link href="/projects" className={styles.backLink}>All projects</Link>
          <Image
            className={styles.facesLogo}
            src="/images/signal/faces-logo.svg"
            alt="FACES"
            width={589}
            height={165}
            unoptimized
          />
          <p>AI beauty coach / FACES app</p>
        </div>

        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <h1 id="layla-title">Layla AI</h1>
            <p className={styles.lede}>
              Personal beauty advice and in-chat shopping, built into FACES.
            </p>
            <div className={styles.heroProof}>
              <p><a href="#my-role">I built Layla&apos;s backend and core AI features.</a></p>
              <p><a href="#reported-impact"><strong>{laylaReportedImpact[0].value} the conversion rate</strong></a> for Layla sessions compared with non-AI sessions, as reported by Chalhoub Group.</p>
            </div>
            <div className={styles.heroActions}>
              {appStoreLink && (
                <a href={appStoreLink.href} target="_blank" rel="noopener noreferrer" className={styles.primaryAction}>
                  Try Layla on the App Store <ExternalArrow />
                </a>
              )}
              {googlePlayLink && (
                <a href={googlePlayLink.href} target="_blank" rel="noopener noreferrer" className={styles.secondaryAction}>
                  Get it on Google Play <ExternalArrow />
                </a>
              )}
            </div>
            <p className={styles.availability}>Available through the FACES mobile app.</p>
          </div>

          <figure className={styles.heroVisual}>
            {/* LCP hero: plain <img> inside <picture> shipping two WebP widths instead of one 2 MB PNG. */}
            <picture style={{ display: 'contents' }}>
              <source
                type="image/webp"
                srcSet={laylaEditorialHero.srcSet}
                sizes={laylaEditorialHero.sizes}
              />
              <img
                className={styles.editorialHero}
                src={laylaEditorialHero.src}
                alt={laylaEditorialHero.alt}
                width={laylaEditorialHero.width}
                height={laylaEditorialHero.height}
                loading="eager"
                fetchPriority="high"
              />
            </picture>
          </figure>
        </div>
      </section>

      <nav className={styles.sectionNav} aria-label="Layla page sections">
        <a href="#entry-points">Where it lives</a>
        <a href="#beauty-passport">Beauty Passport</a>
        <a href="#shop-with-layla">Advice to bag</a>
        <a href="#after-purchase">After purchase</a>
        <a href="#reported-impact">Reported impact</a>
        <a href="#my-role">My role</a>
        <a href="#try-layla">Try Layla</a>
      </nav>

      <section className={styles.journey} aria-labelledby="journey-title">
        <h2 id="journey-title" className={styles.journeyLabel}>The product loop</h2>
        <ol>
          {laylaProductFlow.map((step) => (
            <li key={step.number}>
              <span>{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <LaylaExperience />
      <KeepExploring currentSlug={project.slug} />

      <section id="reported-impact" className={styles.outcome} aria-labelledby="outcome-title">
        <div>
          <p className={styles.eyebrow}>Reported launch impact</p>
          <h2 id="outcome-title">What the launch reported.</h2>
        </div>
        <div className={styles.outcomeCopy}>
          <p>
            Chalhoub Group reports stronger engagement and conversion for Layla sessions than
            non-AI sessions after launch.
          </p>
          <dl>
            {laylaReportedImpact.map((impact) => (
              <div key={impact.value}>
                <dt>{impact.value}</dt>
                <dd>{impact.description}</dd>
              </div>
            ))}
          </dl>
          {launchStoryLink && (
            <a href={launchStoryLink.href} target="_blank" rel="noopener noreferrer" className={styles.outcomeLink}>
              Read the official launch story <ExternalArrow />
            </a>
          )}
          <div className={styles.recognition}>
            <h3 className={styles.eyebrow}>Industry recognition</h3>
            <p>
              FACES / Chalhoub Group was named a 2026 Retail World Awards honoree for Layla AI in{' '}
              <a href={laylaRetailWorldHonors.appliedAi.href}>{laylaRetailWorldHonors.appliedAi.label}</a>
              {' '}and{' '}
              <a href={laylaRetailWorldHonors.pilotToScale.href}>{laylaRetailWorldHonors.pilotToScale.label}</a>.
            </p>
          </div>
        </div>
      </section>

      <section id="my-role" className={styles.role} aria-labelledby="role-title">
        <div>
          <p className={styles.eyebrow}>My role</p>
          <h2 id="role-title">Building the intelligence behind Layla.</h2>
        </div>
        <div className={styles.roleCopy}>
          <p>
            I built Layla&apos;s core: the backend, the AI features around it, and the
            systems that turn a shopper&apos;s context into useful product guidance. I also
            evaluated new AI capabilities and chose which ones to bring into the assistant.
            The FACES app team built the screens and shop surfaces that brought it to shoppers.
          </p>
          <ul>
            <li>Backend &amp; AI core</li>
            <li>Assistant features</li>
            <li>Frontier AI evaluation &amp; implementation</li>
          </ul>
        </div>
      </section>

      <section id="try-layla" className={styles.trySection} aria-labelledby="try-title">
        <div>
          <p className={styles.eyebrow}>Try the product</p>
          <h2 id="try-title">Meet Layla inside FACES.</h2>
        </div>
        <div className={styles.tryActions}>
          {appStoreLink && <a href={appStoreLink.href} target="_blank" rel="noopener noreferrer" className={styles.tryLink}>App Store <ExternalArrow /></a>}
          {googlePlayLink && <a href={googlePlayLink.href} target="_blank" rel="noopener noreferrer" className={styles.tryLink}>Google Play <ExternalArrow /></a>}
          {launchStoryLink && <a href={launchStoryLink.href} target="_blank" rel="noopener noreferrer" className={styles.launchLink}>Read the official launch story <ExternalArrow /></a>}
        </div>
      </section>
    </article>
  )
}
