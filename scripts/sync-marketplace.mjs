/**
 * Sync the dsh plugin marketplace registry (`marketplace/plugins.json`) with
 * the community list (awesome-dsh-plugin, consumed through dsh-market's
 * registry snapshot): verify each new candidate against npm (published, and
 * the latest version declares `dsh.bundle.patch`), then merge verified
 * entries into the registry — existing entries are kept untouched, so
 * maintainer edits (compatibility ranges, removals) survive re-syncs.
 *
 * Usage:
 *   node scripts/sync-marketplace.mjs          # preview the merged registry
 *   node scripts/sync-marketplace.mjs --write  # write marketplace/plugins.json
 */

import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const REGISTRY_PATH = resolve(REPO_ROOT, 'marketplace', 'plugins.json')
const SNAPSHOT_URL = 'https://raw.githubusercontent.com/dsh-market/dsh-market/main/data/registry-snapshot.json'
/** dsh range the maintainer fills in for seed entries without an author declaration. */
const DEFAULT_DSH_RANGE = '>=0.1.0-rc.5'

const CATEGORY_MAP = {
  ui: 'ui', theme: 'theme', session: 'session', memory: 'memory', tools: 'tool',
  skill: 'skill', workflow: 'workflow', notify: 'notification', model: 'model-provider',
  dev: 'dev', fun: 'fun',
}

/** Parse the community snapshot (URL, plugins with name/owner/category/description). */
async function communityList() {
  const response = await fetch(SNAPSHOT_URL)
  if (!response.ok) throw new Error(`community snapshot: HTTP ${response.status}`)
  const doc = JSON.parse(await response.text())
  if (!Array.isArray(doc.plugins)) throw new Error('community snapshot: missing plugins array')
  return doc.plugins
}

/** Read the repo package.json of one community plugin (main, then master). */
async function githubManifest(owner, repo) {
  for (const branch of ['main', 'master']) {
    const response = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/${branch}/package.json`)
    if (!response.ok) continue
    try { return JSON.parse(await response.text()) } catch { return undefined }
  }
  return undefined
}

/** Latest published version + its manifest for one npm package. */
async function npmLatest(name) {
  const response = await fetch(`https://registry.npmjs.org/${encodeURIComponent(name)}`)
  if (!response.ok) return undefined
  try {
    const doc = await response.json()
    const latest = doc['dist-tags']?.latest
    const version = typeof latest === 'string' ? doc.versions?.[latest] : undefined
    return version === undefined ? undefined : { latest, version }
  } catch {
    return undefined
  }
}

/** Build the registry entry for one community plugin, or undefined when it cannot be installed from npm. */
async function verify(plugin) {
  const manifest = await githubManifest(plugin.owner, plugin.name)
  const npmName = manifest?.name
  if (typeof npmName !== 'string' || npmName === '') return undefined
  const npm = await npmLatest(npmName)
  if (npm === undefined) return undefined
  if (typeof npm.version.dsh?.bundle?.patch !== 'string') return undefined
  return {
    name: npmName,
    description: (plugin.description?.en ?? manifest.description ?? '').trim(),
    author: plugin.owner,
    ...(plugin.url !== undefined ? { repository: plugin.url } : {}),
    ...(typeof manifest.license === 'string' ? { license: manifest.license } : {}),
    ...(plugin.category !== undefined && CATEGORY_MAP[plugin.category] !== undefined
      ? { categories: [CATEGORY_MAP[plugin.category]] }
      : {}),
    versions: { [npm.latest]: DEFAULT_DSH_RANGE },
  }
}

const existing = JSON.parse(readFileSync(REGISTRY_PATH, 'utf8'))
const byName = new Map(existing.map(entry => [entry.name, entry]))

const candidates = await communityList()
const queue = [...candidates]
let inflight = 0
const verified = []
await new Promise((resolvePromise) => {
  const next = () => {
    while (inflight < 8 && queue.length > 0) {
      const plugin = queue.shift()
      inflight += 1
      void verify(plugin).then((entry) => {
        if (entry !== undefined) verified.push(entry)
        inflight -= 1
        next()
      })
    }
    if (inflight === 0 && queue.length === 0) resolvePromise()
  }
  next()
})

let added = 0
for (const entry of verified) {
  if (byName.has(entry.name)) continue
  byName.set(entry.name, entry)
  added += 1
}
const merged = [...byName.values()].sort((a, b) => a.name.localeCompare(b.name))

if (process.argv.includes('--write')) {
  writeFileSync(REGISTRY_PATH, `${JSON.stringify(merged, null, 2)}\n`)
  console.log(`sync-marketplace: wrote ${merged.length} entries (${added} new, ${existing.length} existing)`)
} else {
  console.log(`sync-marketplace: ${existing.length} existing, ${added} new verified candidates would be added`)
  for (const entry of verified) {
    if (!byName.has(entry.name) || existing.some(e => e.name === entry.name)) continue
    console.log(`  + ${entry.name}@${Object.keys(entry.versions)[0]}`)
  }
}
