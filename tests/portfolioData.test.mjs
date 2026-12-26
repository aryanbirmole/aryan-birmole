import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  COURSEWORK_AND_FOCUS,
  EXPERIENCE,
  NAV_LINKS,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
} from '../src/data/portfolioData.js'

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC_DIR = path.join(ROOT_DIR, 'public')

function isValidHttpsUrl(value) {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:'
  } catch {
    return false
  }
}

test('PROFILE contains valid contact and social links', () => {
  assert.ok(PROFILE.name.trim().length > 0)
  assert.ok(PROFILE.role.trim().length > 0)
  assert.ok(PROFILE.location.trim().length > 0)
  assert.ok(PROFILE.summary.trim().length > 0)
  assert.match(PROFILE.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/)
  assert.ok(isValidHttpsUrl(PROFILE.github))
  assert.ok(isValidHttpsUrl(PROFILE.linkedin))
})

test('NAV_LINKS use clean section hash targets', () => {
  assert.ok(NAV_LINKS.length >= 3)
  const seen = new Set()
  for (const link of NAV_LINKS) {
    assert.ok(link.label.trim().length > 0)
    assert.match(link.href, /^#[a-z0-9-]+$/i)
    assert.equal(seen.has(link.href), false, `Duplicate nav href: ${link.href}`)
    seen.add(link.href)
  }
})

test('EXPERIENCE and COURSEWORK_AND_FOCUS are complete', () => {
  const ids = new Set()
  for (const item of EXPERIENCE) {
    assert.ok(item.id.trim().length > 0)
    assert.equal(ids.has(item.id), false, `Duplicate experience id: ${item.id}`)
    ids.add(item.id)
    assert.ok(item.period.trim().length > 0)
    assert.ok(item.title.trim().length > 0)
    assert.ok(item.org.trim().length > 0)
    assert.ok(item.detail.trim().length > 0)
    assert.match(item.accent, /^#[0-9A-Fa-f]{6}$/)
  }

  assert.ok(COURSEWORK_AND_FOCUS.coursework.length > 0)
  assert.ok(COURSEWORK_AND_FOCUS.exploring.length > 0)
})

test('SKILL_GROUPS have unique categories and non-empty items', () => {
  const categories = new Set()
  assert.ok(SKILL_GROUPS.length > 0)
  for (const group of SKILL_GROUPS) {
    assert.ok(group.category.trim().length > 0)
    assert.equal(categories.has(group.category), false)
    categories.add(group.category)
    assert.ok(group.items.length > 0)
  }
})

test('PROJECTS entries have valid URLs, complete case studies, and existing image assets', () => {
  const ids = new Set()
  assert.ok(PROJECTS.length > 0)

  for (const project of PROJECTS) {
    assert.ok(project.id.trim().length > 0)
    assert.equal(ids.has(project.id), false, `Duplicate project id: ${project.id}`)
    ids.add(project.id)

    assert.ok(project.title.trim().length > 0)
    assert.ok(project.subtitle.trim().length > 0)
    assert.ok(project.role.trim().length > 0)
    assert.match(project.year, /^\d{4}$/)
    assert.ok(project.summary.trim().length > 0)
    assert.ok(project.stack.length > 0)
    assert.ok(project.highlights.length > 0)

    if (project.liveUrl) assert.ok(isValidHttpsUrl(project.liveUrl), `Invalid liveUrl for ${project.id}`)

    const repoLinks = [project.repoUrl, project.frontendRepoUrl, project.backendRepoUrl].filter(Boolean)
    assert.ok(repoLinks.length > 0, `Missing repository link for ${project.id}`)
    for (const repo of repoLinks) {
      assert.ok(isValidHttpsUrl(repo), `Invalid repo URL for ${project.id}: ${repo}`)
    }

    assert.ok(project.caseStudy, `Missing caseStudy for ${project.id}`)
    assert.ok(project.caseStudy.overview.trim().length > 0)
    assert.ok(project.caseStudy.architecture.length > 0)
    assert.ok(project.caseStudy.modulesShipped.length > 0)
    assert.ok(project.caseStudy.intentionalScope.trim().length > 0)

    assert.ok(project.image.startsWith('/'), `Image path must start with '/': ${project.image}`)
    const imageFile = path.join(PUBLIC_DIR, project.image.replace(/^\//, ''))
    assert.ok(fs.existsSync(imageFile), `Missing image asset: ${imageFile}`)
    assert.ok(fs.statSync(imageFile).size > 0, `Empty image asset: ${imageFile}`)
    assert.ok(Number.isInteger(project.imageWidth) && project.imageWidth > 0)
    assert.ok(Number.isInteger(project.imageHeight) && project.imageHeight > 0)
  }
})

test('SEO assets in public directory reference canonical domain', () => {
  const ogCard = path.join(PUBLIC_DIR, 'og-card.png')
  const favicon = path.join(PUBLIC_DIR, 'ab-favicon.svg')
  const notFound = path.join(PUBLIC_DIR, '404.html')
  const robots = path.join(PUBLIC_DIR, 'robots.txt')
  const sitemap = path.join(PUBLIC_DIR, 'sitemap.xml')

  assert.ok(fs.existsSync(ogCard) && fs.statSync(ogCard).size > 0)
  assert.ok(fs.existsSync(favicon) && fs.statSync(favicon).size > 0)
  assert.ok(fs.existsSync(notFound) && fs.statSync(notFound).size > 0)
  assert.match(fs.readFileSync(robots, 'utf8'), /https:\/\/aryanbirmole\.vercel\.app\/sitemap\.xml/)
  assert.match(fs.readFileSync(sitemap, 'utf8'), /<loc>https:\/\/aryanbirmole\.vercel\.app\/<\/loc>/)
})
