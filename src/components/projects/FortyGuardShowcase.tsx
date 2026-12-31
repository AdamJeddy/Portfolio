import Image from 'next/image'
import Link from 'next/link'
import { fortyGuardFeature } from '@/lib/homepage-projects'
import { fortyGuardLinks, type ProjectItem } from '@/lib/projects'

const films = [
  { title: 'Meet the Startup: FortyGuard', detail: 'NVIDIA shares how FortyGuard turns temperature data into urban heat maps.', source: 'NVIDIA / April 2025', href: 'https://www.youtube.com/watch?v=Bx46gIf6ZY4', image: 'nvidia-spotlight' },
  { title: 'Temperature Dashboard v1', detail: 'The FortyGuard team walks through the first US release.', source: 'FortyGuard / February 2025', href: fortyGuardLinks.launch.href, image: 'launch-demo' },
]

const coverageLinks = [
  { brand: 'FortyGuard', logo: 'fortyguard-logo', width: 189, height: 35, label: 'Temperature Dashboard', href: fortyGuardLinks.dashboard.href },
  { brand: 'NVIDIA', logo: 'nvidia-logo', width: 167, height: 32, label: 'Earth Day coverage and GTC presentation', href: 'https://blogs.nvidia.com/blog/earth-day-2024-climate-tech-ai-startups/' },
  { brand: 'Google', logo: 'google-logo', width: 76, height: 24, label: 'For Startups Accelerator case study', href: 'https://services.google.com/fh/files/misc/final_accelerator_impact_report_2025.pdf#page=13' },
]

export default function FortyGuardShowcase({ project }: { project: ProjectItem }) {
  return (
    <>
      <section className="forty-hero" aria-labelledby="case-title">
        <Link className="studio-back studio-label" href="/projects">All projects</Link>
        <div className="forty-intro">
          <div>
            <p className="studio-label">Climate technology / Abu Dhabi</p>
            <h1 id="case-title">{project.title}</h1>
          </div>
          <p>Map urban heat, street by street. I led engineering on the Temperature Operating System and built its first dashboard.</p>
        </div>
        <figure className="forty-city">
          <picture>
            <source media="(max-width: 768px)" srcSet={fortyGuardFeature.mobile.src} width={fortyGuardFeature.mobile.width} height={fortyGuardFeature.mobile.height} />
            <Image src={fortyGuardFeature.src} alt={fortyGuardFeature.alt} width={fortyGuardFeature.width} height={fortyGuardFeature.height} sizes="93vw" loading="eager" fetchPriority="high" />
          </picture>
          <figcaption>
            <span>{fortyGuardFeature.caption}</span>
            <span className="forty-legend">Cooler <span aria-hidden="true" /> Warmer</span>
          </figcaption>
        </figure>
      </section>
      <section className="product-feature-section forty-contribution" aria-labelledby="forty-work-title">
        <div>
          <p className="studio-label">May 2023 – May 2025</p>
          <h2 id="forty-work-title">The Temperature Dashboard</h2>
          <p>I built the first version and led the 10-person engineering team that took it to launch. It took planners from a citywide heat map to a street-level cooling analysis.</p>
          <p className="forty-data"><strong>32B+</strong> GPS data points ingested daily by FortyGuard, as reported in <a href="https://www.youtube.com/watch?v=Bx46gIf6ZY4">NVIDIA’s April 2025 feature</a>.</p>
        </div>
        <dl className="forty-work">
          <div><dt>Map a US city</dt><dd>Choose any city in the US and a time to generate a heat map and find the hottest parts of the city.</dd></div>
          <div><dt>Zoom into a street</dt><dd>Pick a hotspot and analyze it at street level. Compare exposed blocks, intersections, and cooler areas nearby.</dd></div>
          <div><dt>Identify ways to cool it</dt><dd>Use the analysis to see where shade, trees, or changes to surface materials might help, and which streets to prioritize.</dd></div>
        </dl>
      </section>
      <section className="product-feature-section forty-media" aria-labelledby="forty-media-title">
        <h2 id="forty-media-title">Launch and coverage</h2>
        <div className="forty-film-grid">
          {films.map(film => (
            <a className="forty-film" key={film.href} href={film.href}>
              <div className="forty-film-preview">
                <Image src={`/images/projects/fortyguard/${film.image}.webp`} width={1280} height={720} sizes="(max-width: 768px) 87vw, 45vw" alt="" />
                <span aria-hidden="true">▶</span>
              </div>
              <p className="studio-label">{film.source}</p>
              <h3>{film.title} <span aria-hidden="true">↗</span></h3>
              <p>{film.detail}</p>
            </a>
          ))}
        </div>
        <ul className="forty-coverage-links" aria-label="Product and further coverage">
          {coverageLinks.map(link => (
            <li key={link.brand}>
              <a href={link.href}>
                <Image src={`/images/projects/fortyguard/${link.logo}.webp`} width={link.width} height={link.height} alt={link.brand} />
                <span>{link.label} <span aria-hidden="true">↗</span></span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
