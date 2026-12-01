import type { MetadataRoute } from 'next'
import { designRoutes, siteUrl } from '@/lib/design-pages'
import { answerHubPath, answerPath } from '@/lib/answer-paths'
import answerContent from '@/content/answers.json'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {

  // The marketing sitemap remains available without initializing the blog CMS.
  // Preserve dynamic blog entries whenever the existing CMS is configured.
  const posts = process.env.CONTENTFUL_SPACE_ID && process.env.CONTENTFUL_ACCESS_TOKEN
    ? (await (await import('@/lib/contentful')).contentfulService.getAllPosts(1, 500)).posts
    : []

  const routes = [
    ...designRoutes,
    answerHubPath,
    ...answerContent.answers.map(({ slug }) => answerPath(slug)),
    '/blogs',
    '/join-developer',
  ]

  const staticPages: MetadataRoute.Sitemap = routes.map((route) => ({
    url: route === '/' ? siteUrl : `${siteUrl}${route}`,
    changeFrequency: route === '/blogs' ? 'hourly' : 'monthly',
    priority: route === '/' ? 1 : 0.8,
  }))

  // Dynamic blog post pages — auto-generated from Contentful
  const blogPages: MetadataRoute.Sitemap = posts.map((post) => {
    const updatedAt = (post.sys as { updatedAt?: string }).updatedAt
    return {
      url: `${siteUrl}/blogs/${encodeURIComponent(post.fields.slug)}`,
      ...(updatedAt && !Number.isNaN(Date.parse(updatedAt))
        ? { lastModified: new Date(updatedAt) }
        : {}),
      changeFrequency: 'hourly',
      priority: 0.6,
    }
  })

  return [...staticPages, ...blogPages]
}
