import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { JSDOM } from 'jsdom'

// Run against a locally running app: node scripts/verify-discovery.mjs [base URL].
const base = process.argv[2] || 'http://127.0.0.1:3000'
const pages = JSON.parse(await readFile(new URL('../content/site-pages.json', import.meta.url), 'utf8'))
const seo = JSON.parse(await readFile(new URL('../content/page-seo.json', import.meta.url), 'utf8'))
const { hub, answers } = JSON.parse(await readFile(new URL('../content/answers.json', import.meta.url), 'utf8'))
const origin = 'https://www.n8ndevelopers.com'
const answerPages = [['/answers', hub], ...answers.map(answer => [`/answers/${answer.slug}`, answer])]
const descriptions = new Set()

async function checkPage(route, title, description) {
  const response = await fetch(new URL(route, base), { headers: { 'User-Agent': 'Googlebot' } })
  assert.equal(response.status, 200, route)
  assert(!response.redirected, `redirected canonical URL: ${route}`)
  assert.doesNotMatch(response.headers.get('x-robots-tag') || '', /noindex|nofollow|\bnone\b/i, route)
  const document = new JSDOM(await response.text()).window.document
  assert.equal(document.title, title, `title: ${route}`)
  assert.equal(document.querySelectorAll('meta[name="description"]').length, 1, route)
  assert.equal(document.querySelector('meta[name="description"]')?.content, description, route)
  assert(!descriptions.has(description), `duplicate description: ${route}`)
  descriptions.add(description)
  assert.equal(document.querySelector('link[rel="canonical"]')?.href, `${origin}${route}`, route)
  assert(document.querySelector('meta[name="keywords"]')?.content, `keyword tags: ${route}`)
  const robots = (document.querySelector('meta[name="robots"]')?.content || '').split(',').map(token => token.trim().toLowerCase())
  assert(robots.includes('index') && robots.includes('follow'), `indexable: ${route}`)
  for (const tag of document.querySelectorAll('meta[name="robots"], meta[name="googlebot"]')) {
    assert.doesNotMatch(tag.content, /\b(noindex|nofollow|none)\b/i, route)
  }
  assert.equal(document.querySelector('meta[property="og:description"]')?.content, description, route)
  assert.equal(document.querySelector('meta[name="twitter:description"]')?.content, description, route)
  assert.equal(document.querySelectorAll('h1').length, 1, route)
  return document
}

function graphFor(document, route) {
  const graphs = [...document.querySelectorAll('script[type="application/ld+json"]')].map(script => JSON.parse(script.textContent))
  assert.equal(graphs.length, 1, `one connected graph: ${route}`)
  return graphs[0]['@graph']
}

for (const [route, page] of Object.entries(pages)) {
  const document = await checkPage(route, page.title, seo[route].description)
  const graph = graphFor(document, route)
  assert(graph.some(node => node['@type'] === 'WebSite'), route)
  assert(graph.some(node => node['@type'] === 'BreadcrumbList'), route)
  assert(graph.some(node => node['@id'] === `https://www.n8ndevelopers.com${route}#webpage`), route)
  if (route === '/') {
    const learnMore = document.querySelector('.annc a[href="/labs-24"]')
    assert.match(learnMore?.textContent || '', /learn more/i, 'announcement links to the Labs 24 page')
    assert(document.querySelector('a[href="/answers"]'), 'home links to answers hub')
    assert(document.querySelector('#book .bk-original'), 'booking rendered in source design section')
    assert(document.querySelector('#book .bk-cal .days') && document.querySelector('#book .bk-time .slots'), 'original calendar and time columns')
    assert(document.querySelector('#book a[href="https://cal.com/sasharay/30min"]'), 'same Cal booking link')
  }
  document.defaultView.close()
}

for (const [route, page] of answerPages) {
  const document = await checkPage(route, page.title, page.description)
  const canonical = `${origin}${route}`
  const content = selector => document.querySelector(selector)?.content
  assert.deepEqual(content('meta[name="keywords"]').split(',').map(word => word.trim()), page.keywords, route)
  for (const lang of ['en', 'x-default']) {
    assert.equal(document.querySelector(`link[rel="alternate"][hreflang="${lang}"]`)?.href, canonical, route)
  }
  assert.equal(content('meta[property="og:url"]'), canonical, route)
  assert.equal(content('meta[property="og:title"]'), page.title, route)
  assert.equal(content('meta[name="twitter:title"]'), page.title, route)
  assert.equal(content('meta[name="twitter:card"]'), 'summary_large_image', route)
  assert(content('meta[property="og:image"]') && content('meta[name="twitter:image"]'), `social images: ${route}`)

  const graph = graphFor(document, route)
  const crumbs = graph.find(node => node['@type'] === 'BreadcrumbList')?.itemListElement
  const breadcrumbUrls = [`${origin}/`, `${origin}/answers`]
  if (page !== hub) breadcrumbUrls.push(canonical)
  assert.deepEqual(crumbs?.map(crumb => crumb.item), breadcrumbUrls, route)
  const entity = graph.find(node => node['@type'] === 'FAQPage')?.mainEntity
  const entries = page === hub ? answers : [page]
  const paragraphs = new Set([...document.querySelectorAll('p')].map(p => p.textContent.trim()))
  assert.equal(entity?.length, entries.length, `FAQ entries: ${route}`)
  for (const { slug, question, answer } of entries) {
    const structured = entity.find(item => item['@type'] === 'Question' && item.name === question)
    assert.equal(structured?.acceptedAnswer?.text, answer, `FAQ text: ${slug}`)
    assert(paragraphs.has(answer), `rendered answer: ${slug} on ${route}`)
    if (page === hub) assert(document.querySelector(`a[href="/answers/${slug}"]`), `hub link: ${slug}`)
  }
  if (page !== hub) {
    assert.equal(document.querySelector('h1').textContent.trim(), page.question, route)
    assert(document.querySelector('a[href="/answers"]'), `link back to hub: ${route}`)
    for (const slug of page.related) assert(document.querySelector(`a[href="/answers/${slug}"]`), `related link: ${route} to ${slug}`)
  }
  document.defaultView.close()
}

const robotsResponse = await fetch(new URL('/robots.txt', base))
assert.equal(robotsResponse.status, 200)
const robots = await robotsResponse.text()
for (const agent of ['*', 'OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Googlebot', 'Bingbot']) assert(robots.includes(`User-Agent: ${agent}`), agent)
for (const group of robots.split(/\n\s*\n/).filter(group => group.includes('User-Agent:'))) {
  assert.doesNotMatch(group, /^Disallow:\s*\/answers/m)
  for (const path of ['/api/', '/blogs/admin', '/blogs/preview']) assert(group.includes(`Disallow: ${path}`), path)
  assert(group.includes('Allow: /'), 'public pages crawlable')
}
assert(robots.includes('Sitemap: https://www.n8ndevelopers.com/sitemap.xml'))
const sitemap = await (await fetch(new URL('/sitemap.xml', base))).text()
for (const route of [...Object.keys(pages), ...answerPages.map(([path]) => path), '/blogs']) assert(sitemap.includes(`<loc>https://www.n8ndevelopers.com${route === '/' ? '' : route}</loc>`), `sitemap: ${route}`)
assert(!sitemap.includes('/blogs/admin'))
const retiredRoute = '/join-developer'
assert(!sitemap.includes(retiredRoute))
const retiredPage = await fetch(new URL(retiredRoute, base), { redirect: 'manual' })
assert.equal(retiredPage.status, 404, retiredRoute)
for (const route of ['/llms.txt', '/llms-full.txt']) {
  const response = await fetch(new URL(route, base))
  assert.equal(response.status, 200, route)
  assert.match(response.headers.get('content-type'), /text\/(plain|markdown)/)
  const body = await response.text()
  assert(!body.includes(retiredRoute), route)
  for (const marketing of Object.keys(pages)) assert(body.includes(`https://www.n8ndevelopers.com${marketing}`), `${route}: ${marketing}`)
  for (const [path] of answerPages) assert(body.includes(`${origin}${path}`), `${route}: ${path}`)
  if (route === '/llms-full.txt') {
    for (const { slug, answer } of answers) assert(body.includes(answer), `full answer: ${slug}`)
  }
  assert(!body.includes('<script'), 'no executable scripts in discovery text')
  if (route === '/llms.txt') assert(body.includes('https://cal.com/sasharay/30min'))
}
const privateResponse = await fetch(new URL('/api/_seo-header-probe', base), { method: 'HEAD' })
assert.match(privateResponse.headers.get('x-robots-tag') || '', /noindex/)
console.log(`Passed: ${Object.keys(pages).length} marketing pages, ${answerPages.length} answer routes, crawler rules, sitemap, AI-readable endpoints, booking markup and private-route headers.`)
