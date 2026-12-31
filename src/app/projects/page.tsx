import Image from 'next/image'
import Link from 'next/link'
import ProjectShowcase from '@/components/media/ProjectShowcase'
import { createPageMetadata } from '@/lib/metadata'
import { projectIndexFeatures } from '@/lib/homepage-projects'
import { getProjectBySlug } from '@/lib/projects'
import { obsidianPath, obsidianTitle } from '@/lib/obsidian-catalog'

export const metadata = createPageMetadata({
  path: '/projects',
  title: 'Projects by Adam Ahsan',
  absoluteTitle: true,
  description:
    'Explore AI products, temperature intelligence, and independent apps by Adam Ahsan, including Layla AI, FortyGuard, and Qeemat.',
})

const compactFeatures = [
  {
    slug: 'synaera', label: 'University capstone',
    images: [{ src: '/images/projects/synaera/hero.webp', width: 485, height: 778 }],
  },
  {
    slug: 'track-my-salah', label: 'Independent app',
    images: [
      { src: '/images/projects/track-my-salah/stats-monthly.webp', width: 720, height: 1560 },
      { src: '/images/projects/track-my-salah/tracker.webp', width: 720, height: 1560 },
    ],
  },
] as const

export default function Projects() {
  return (
    <>
      <section className="studio-index-hero" aria-labelledby="projects-title">
        <p className="studio-label">Selected work by Adam Ahsan</p>
        <h1 id="projects-title">Things I&apos;m building.</h1>
        <p>Projects, experiments, and ideas I wanted to make real.</p>
      </section>
      {projectIndexFeatures.map((feature, index) => {
        const project = getProjectBySlug(feature.slug)
        if (!project) return null
        return (
          <Link className={`studio-project-row studio-project-row--${project.slug}`} href={`/projects/${project.slug}`} key={project.slug}>
            <div>
              <p className="studio-label">{String(index + 1).padStart(2, '0')} / {feature.label}</p>
              <h2>{project.title}</h2>
              <p>{feature.summary}</p>
              <span className="studio-action">Explore project <Image src="/icons/arrow-up-right.svg" alt="" width={20} height={20} /></span>
            </div>
            <ProjectShowcase slug={project.slug} priority={index === 0} />
          </Link>
        )
      })}
      <div className="studio-compact-projects">
        {compactFeatures.map(feature => {
          const project = getProjectBySlug(feature.slug)
          if (!project) return null
          return (
            <section key={feature.slug} className={`studio-compact-project studio-compact-project--${feature.slug}`} aria-labelledby={`${feature.slug}-title`}>
              <Link href={`/projects/${feature.slug}`}>
                <div>
                  <p className="studio-label">{feature.label}</p>
                  <h2 id={`${feature.slug}-title`}>{project.title}</h2>
                  <p>{project.description}</p>
                  <span className="studio-action">Explore project <Image src="/icons/arrow-up-right.svg" alt="" width={20} height={20} /></span>
                </div>
                <div className="studio-compact-art">
                  {feature.images.map(image => <Image key={image.src} src={image.src} width={image.width} height={image.height} alt="" sizes="(max-width: 768px) 35vw, 16vw" />)}
                </div>
              </Link>
            </section>
          )
        })}
      </div>
      <section className="studio-project-list" aria-labelledby="project-resources">
        <h2 id="project-resources">Resources</h2>
        <ul>
          <li><Link href={obsidianPath}>
            <h3>{obsidianTitle}</h3><p>Free Markdown templates and workflows for Obsidian.</p>
            <Image src="/icons/arrow-up-right.svg" alt="" width={24} height={24} />
          </Link></li>
        </ul>
      </section>
    </>
  )
}
