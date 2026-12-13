import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const [repository, ref = 'main'] = process.argv.slice(2)
if (!repository) throw new Error('Usage: node scripts/sync-obsidian-catalog.mjs <template-repository> [ref]')

function git(...args) {
  return execFileSync('git', ['-C', repository, ...args], { encoding: 'utf8' }).trim()
}

const revision = git('rev-parse', '--verify', '--end-of-options', ref + '^{commit}')
const markdown = git('show', revision + ':README.md')
const readmePaths = new Set()
const ids = new Set()
const templates = Array.from(
  markdown.matchAll(/^\| ([^|\r\n]+) \| \[([^\]\r\n]+)\]\(([^)\r\n]+Template\.md)\) \| ([^|\r\n]+) \|$/gm),
  ([, category, title, encodedPath, description]) => {
    const path = decodeURIComponent(encodedPath)
    const source = git('show', revision + ':' + path)
    const id = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1]
      .match(/^note_type: ([a-z0-9-]+)\r?$/m)?.[1]
    if (!id || ids.has(id) || readmePaths.has(path)) {
      throw new Error('Expected a unique template path and note_type for ' + path)
    }

    ids.add(id)
    readmePaths.add(path)
    return { id, category, title, description, path }
  },
)

const sourcePaths = git('ls-tree', '-r', '--name-only', '-z', revision).split('\0')
  .filter(path => /^[^/.][^/]*\/[^/]*Template\.md$/.test(path))
if (!sourcePaths.length || sourcePaths.length !== templates.length || sourcePaths.some(path => !readmePaths.has(path))) {
  throw new Error('README catalog must list every top-level category template')
}

const output = new URL('../src/lib/obsidian-templates.json', import.meta.url)
writeFileSync(output, JSON.stringify({ revision, templates }, null, 2) + '\n')
console.log('Synced ' + templates.length + ' templates from ' + revision)
