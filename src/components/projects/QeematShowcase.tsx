import Image from 'next/image'
import Link from 'next/link'
import type { ProjectItem } from '@/lib/projects'
import ProductScreens from './ProductScreens'

const shoppingTasks = [
  {
    title: 'Save a product and wait for your price.',
    description: 'Paste a link from a supported store to start a watchlist. Set a target price or a back-in-stock alert and let Qeemat check in the background on Android.',
    image: 'watchlist',
    alt: 'Qeemat watchlist showing saved searches, new-item counts, and an out-of-stock group.',
  },
  {
    title: 'Compare offers before you buy.',
    description: 'Search for an item across stores. When Qeemat finds matching offers, you can compare prices in one place and go straight to the retailer.',
    image: 'compare',
    alt: 'Qeemat comparison screen identifying the lowest listed price among matched stores.',
  },
  {
    title: 'Follow a store’s new arrivals.',
    description: 'Save a category, sale page, or search from a supported retailer. Qeemat flags new listings so you can check what has appeared since your last visit.',
    image: 'watched-list',
    alt: 'Qeemat watched list displaying products from a saved retailer listing.',
  },
] as const

const heroScreens = [
  { src: '/images/projects/qeemat/watchlist.webp', width: 720, height: 1454, alt: 'Qeemat watchlist with saved store pages and new items.' },
  { src: '/images/projects/qeemat/price-history.webp', width: 720, height: 1454, alt: 'Price insights showing the current, lowest, and highest recorded prices and a history chart.' },
  { src: '/images/projects/qeemat/compare.webp', width: 720, height: 1454, alt: 'Price comparison showing offers at different stores.' },
] as const

export default function QeematShowcase({ project }: { project: ProjectItem }) {
  return (
    <>
      <section className="studio-case-hero qeemat-hero" aria-labelledby="case-title">
        <Link className="studio-back studio-label" href="/projects">All projects</Link>
        <div className="qeemat-hero-grid">
          <div>
            <p className="studio-label">UAE shopping / Android alpha</p>
            <h1 id="case-title">{project.title}</h1>
            <p className="studio-case-summary">Know when to buy.</p>
            <p className="studio-product-lede">Save something you want, see how its price has changed, and get an alert when it hits your target or comes back in stock.</p>
            <div className="studio-product-actions">
              {project.links.map(link => <a key={link.href} href={link.href}>{link.label} <span aria-hidden="true">↗</span></a>)}
            </div>
          </div>
          <ProductScreens screens={heroScreens} caption="Watchlist, price history, and price comparison in Qeemat" />
        </div>
      </section>
      <section className="qeemat-walkthrough" aria-labelledby="qeemat-walkthrough-title">
        <h2 id="qeemat-walkthrough-title">How it works</h2>
        <div className="qeemat-task-grid">
          {shoppingTasks.map(task => (
            <section key={task.image} className="qeemat-task">
              <div>
                <h3>{task.title}</h3>
                <p>{task.description}</p>
              </div>
              <Image
                src={`/images/projects/qeemat/${task.image}.webp`}
                alt={task.alt}
                width={720}
                height={1454}
                sizes="(max-width: 768px) 75vw, 280px"
              />
            </section>
          ))}
        </div>
      </section>
      <section className="studio-story qeemat-details" aria-labelledby="qeemat-availability">
        <h2 id="qeemat-availability">Shopping in the UAE</h2>
        <div>
          <p>Qeemat works with supported stores including Noon, Nike UAE, Ounass, and Sun &amp; Sand Sports. Store coverage varies by feature.</p>
          <p>Your watchlist and price history stay on your device. I built Qeemat as an independent Android app, and you can try the alpha through GitHub Releases.</p>
        </div>
      </section>
    </>
  )
}
