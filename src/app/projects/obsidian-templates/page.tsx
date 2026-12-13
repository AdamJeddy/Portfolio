import Link from 'next/link'
import { createPageMetadata } from '@/lib/metadata'
import { obsidianCatalog, obsidianPath } from '@/lib/obsidian-catalog'
import styles from './catalog.module.css'

export const metadata = createPageMetadata({
  path: obsidianPath,
  title: 'Free Obsidian Templates and Workflows',
  description: 'Browse Markdown templates for Obsidian, including daily notes, personal contacts, project dashboards, and study notes. No community plugins required.',
})

const categories = Map.groupBy(obsidianCatalog.templates, template => template.category)

export default function ObsidianCatalogPage() {
  return (
    <article className={styles.catalog}>
      <header className={styles.hero}>
        <Link className="studio-back studio-label" href="/projects">All projects</Link>
        <h1>Obsidian templates</h1>
        <p>{obsidianCatalog.templates.length} Markdown templates for daily notes, projects, study, reading, and personal contacts. No community plugins required.</p>
        <div className={styles.links}>
          <a className="studio-action" href={obsidianCatalog.archiveUrl}>Download all (.zip)</a>
          <a className="studio-action" href={obsidianCatalog.setupUrl}>Setup guide</a>
          <a className="studio-action" href={obsidianCatalog.repository}>GitHub repository</a>
          <a className="studio-action" href={obsidianCatalog.licenseUrl}>MIT license</a>
        </div>
      </header>

      <section className={styles.section} aria-labelledby="workflows-title">
        <h2 id="workflows-title">See the workflows in use</h2>
        <div className={styles.workflows}>
          {obsidianCatalog.workflows.map(workflow => (
            <div key={workflow.id}>
              <h3>{workflow.title}</h3>
              <p>{workflow.description}</p>
              <ul>
                {workflow.examples.map(example => <li key={example.url}><a href={example.url}>{example.title}</a></li>)}
              </ul>
              <a href={workflow.guideUrl}>Read the {workflow.id === 'people' ? 'contact' : 'project'} workflow guide</a>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="catalog-title">
        <h2 id="catalog-title">Browse the templates</h2>
        <p>Preview each template on GitHub or open its raw Markdown to copy into your vault. Use Obsidian’s core Templates plugin to fill dates and titles when inserting a note.</p>
        <p><a href={`${obsidianPath}/catalog.json`}>Machine-readable catalog (JSON)</a></p>
        <nav className={styles.categories} aria-label="Template categories">
          {[...categories.keys()].map(category => (
            <a key={category} href={`#category-${categoryId(category)}`}>{category}</a>
          ))}
        </nav>
        {[...categories].map(([category, templates]) => (
          <section key={category} className={styles.group} id={`category-${categoryId(category)}`}>
            <h3>{category}</h3>
            <ul className={styles.templates}>
              {templates.map(template => (
                <li key={template.id} id={template.id}>
                  <div>
                    <h4>{template.title}</h4>
                    <p>{template.description}</p>
                  </div>
                  <div className={styles.templateLinks}>
                    <a href={template.previewUrl} aria-label={`Preview ${template.title}`}>Preview</a>
                    <a href={template.markdownUrl} aria-label={`Raw Markdown for ${template.title}`}>Raw Markdown</a>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>
    </article>
  )
}

function categoryId(category: string) {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}
