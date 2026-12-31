import Image from 'next/image'
import Link from 'next/link'
import type { ProjectItem } from '@/lib/projects'
import ProductScreens from './ProductScreens'

const root = '/images/projects/track-my-salah'
const screens = [
  { src: `${root}/stats-monthly.webp`, width: 720, height: 1560, alt: 'Monthly prayer calendar with colour-coded entries.' },
  { src: `${root}/tracker.webp`, width: 720, height: 1560, alt: 'Daily tracker with five prayers and options to mark each as congregational, prayed, made up, or missed.' },
  { src: `${root}/stats-yearly.webp`, width: 720, height: 1560, alt: 'Prayer statistics and the missed-prayer list.' },
] as const

export default function SalahShowcase({ project }: { project: ProjectItem }) {
  return (
    <>
      <section className="studio-case-hero salah-hero" aria-labelledby="case-title">
        <Link className="studio-back studio-label" href="/projects">All projects</Link>
        <div className="salah-hero-grid">
          <div>
            <p className="studio-label">Offline prayer journal</p>
            <h1 id="case-title">{project.title}</h1>
            <p className="studio-case-summary">Keep a record of the prayers you make.</p>
            <p className="studio-product-lede">Log your five daily prayers, see what you need to make up, and follow your progress at your own pace.</p>
            <div className="studio-product-actions">
              {project.links.map(link => <a key={link.href} href={link.href}>{link.label} <span aria-hidden="true">↗</span></a>)}
            </div>
          </div>
          <ProductScreens screens={screens} caption="Monthly calendar, daily tracker, and missed-prayer review" />
        </div>
      </section>
      <section className="product-feature-section salah-features" aria-labelledby="salah-features-title">
        <h2 id="salah-features-title">From today’s prayers to the bigger picture.</h2>
        <div className="project-feature-grid">
          <div><h3>Log each prayer</h3><p>Use the daily tracker to record what you prayed, in congregation or on your own. The date is shown in both the Hijri and Gregorian calendars.</p></div>
          <div><h3>Make up what you missed</h3><p>See prayers you marked as missed. When you make one up, mark it as Qada to update the original entry.</p></div>
          <div><h3>See your patterns</h3><p>Use the monthly calendar and yearly heatmap to see how your practice changes over time.</p></div>
        </div>
      </section>
      <section className="product-feature-section salah-private" aria-labelledby="salah-private-title">
        <div>
          <h2 id="salah-private-title">A journal that stays with you.</h2>
          <p>Your entries stay on your device and the app works offline. Export a CSV backup whenever you want to keep a copy.</p>
          <p>Set the prayer reminders you want. On Android, the widget gives you a glance at today’s progress.</p>
          <Link href="/track-my-salah-privacy-policy">Read the privacy policy ↗</Link>
        </div>
        <Image src={`${root}/widget.webp`} alt="Track My Salah Android widget showing today’s five prayers at a glance." width={720} height={379} sizes="(max-width: 768px) 87vw, 450px" />
      </section>
    </>
  )
}
