import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import LaylaShowcase from '@/components/projects/LaylaShowcase'
import QeematShowcase from '@/components/projects/QeematShowcase'
import FortyGuardShowcase from '@/components/projects/FortyGuardShowcase'
import SalahShowcase from '@/components/projects/SalahShowcase'
import SynaeraShowcase from '@/components/projects/SynaeraShowcase'
import type { ComponentType } from 'react'
import { createPageMetadata } from '@/lib/metadata'
import { createProjectGraph, serializeJsonLd } from '@/lib/schema'
import { getProjectBySlug, projects, type ProjectItem } from '@/lib/projects'

interface ProjectPageProps {
  params: Promise<{ slug: string }>
}

const projectShowcases: Record<string, ComponentType<{ project: ProjectItem }> | undefined> = {
  qeemat: QeematShowcase,
  fortyguard: FortyGuardShowcase,
  'track-my-salah': SalahShowcase,
  synaera: SynaeraShowcase,
}

export function generateStaticParams() {
  return projects.map(project => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params
  const project = getProjectBySlug(slug)
  if (!project) return {}
  return createPageMetadata({
    path: `/projects/${project.slug}`,
    title: project.slug === 'qeemat' ? 'Qeemat: UAE Price Tracker for Android' : project.title,
    description: project.description,
  })
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params
  const project = getProjectBySlug(slug)
  if (!project) notFound()
  const otherProjects = projects.filter(item => item.slug !== slug)
  const structuredData = serializeJsonLd(createProjectGraph(project))

  if (project.slug === 'layla-ai') {
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
        <LaylaShowcase project={project} />
      </>
    )
  }

  const Showcase = projectShowcases[slug]
  if (!Showcase) notFound()

  return (
    <article className={`studio-case studio-case--${slug}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
      <Showcase project={project} />
      <section className="studio-next" aria-label="Other projects">
        <p className="studio-label">Keep exploring</p>
        <ul className="studio-related-list">
          {otherProjects.map(other => <li key={other.slug}><Link href={`/projects/${other.slug}`}>
            {other.title}<Image src="/icons/arrow-up-right.svg" alt="" width={20} height={20} />
          </Link></li>)}
        </ul>
      </section>
    </article>
  )
}
