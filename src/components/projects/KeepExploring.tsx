import Image from 'next/image'
import Link from 'next/link'
import { projects } from '@/lib/projects'

export default function KeepExploring({ currentSlug }: { currentSlug: string }) {
  return (
    <section className="studio-next" aria-label="Other projects">
      <p className="studio-label">Keep exploring</p>
      <ul className="studio-related-list">
        {projects.filter(project => project.slug !== currentSlug).map(project => (
          <li key={project.slug}>
            <Link href={`/projects/${project.slug}`}>
              {project.title}<Image src="/icons/arrow-up-right.svg" alt="" width={20} height={20} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
