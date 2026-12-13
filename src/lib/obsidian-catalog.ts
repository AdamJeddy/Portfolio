import snapshot from './obsidian-templates.json'
import { SITE_URL } from './site'

export const obsidianPath = '/projects/obsidian-templates'
export const obsidianTitle = 'Obsidian Templates'
export const obsidianRepository = 'https://github.com/AdamJeddy/Bunch-of-Obsidian-Templates'
const rawBase = 'https://raw.githubusercontent.com/AdamJeddy/Bunch-of-Obsidian-Templates'
const license = 'MIT'
const requirements = {
  communityPlugins: [],
  automaticVariables: 'Obsidian core Templates for insertion into an existing note. Daily notes and Unique note creator can also expand supported variables when configured with a template.',
  manualUse: 'Copy the Markdown and replace template variables manually.',
}

function encodePath(path: string) {
  return path.split('/').map(encodeURIComponent).join('/')
}

function sourceUrl(path: string) {
  return `${obsidianRepository}/blob/${snapshot.revision}/${encodePath(path)}`
}

const workflows = [
  {
    id: 'people',
    title: 'Personal and professional contacts',
    description: 'Keep one note per person and link contacts from meeting notes and projects.',
    guideUrl: sourceUrl('docs/people.md'),
    templateIds: ['person-personal', 'person-professional', 'meeting'],
    examples: [
      { title: 'Maya Chen, personal contact', url: sourceUrl('examples/People/Maya Chen.md') },
      { title: 'Sam Rivera, professional contact', url: sourceUrl('examples/People/Sam Rivera.md') },
    ],
  },
  {
    id: 'projects',
    title: 'Project, meeting, decision, and retrospective',
    description: 'Plan a project, capture meetings, record decisions, and review the outcome from a dashboard.',
    guideUrl: sourceUrl('docs/workflows/project-workflow.md'),
    templateIds: ['project', 'meeting', 'decision', 'retrospective', 'project-dashboard'],
    examples: [
      { title: 'Community Garden project dashboard', url: sourceUrl('examples/Project workflow/Project Dashboard.md') },
      { title: 'Garden Watering Plan decision', url: sourceUrl('examples/Project workflow/Garden Watering Plan.md') },
    ],
  },
]

export const obsidianCatalog = {
  schemaVersion: 1,
  title: obsidianTitle,
  url: `${SITE_URL}${obsidianPath}`,
  repository: obsidianRepository,
  sourceRevision: snapshot.revision,
  license,
  licenseUrl: sourceUrl('LICENSE'),
  setupUrl: sourceUrl('docs/usage.md'),
  archiveUrl: `${obsidianRepository}/archive/${snapshot.revision}.zip`,
  requirements,
  workflows,
  templates: snapshot.templates.map(template => ({
    ...template,
    url: `${SITE_URL}${obsidianPath}#${template.id}`,
    previewUrl: sourceUrl(template.path),
    markdownUrl: `${rawBase}/${snapshot.revision}/${encodePath(template.path)}`,
    workflowIds: workflows.filter(workflow => workflow.templateIds.includes(template.id)).map(workflow => workflow.id),
  })),
}
