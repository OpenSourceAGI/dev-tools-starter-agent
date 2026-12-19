import type { MetadataRoute } from 'next'
import { getPosts, getTags } from '@/lib/fumadocs/blog'
import { blogAuthors, blogSource, source } from '@/lib/source'
import { url } from '@/lib/url'

export const revalidate = false

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const items = await Promise.all(
    source.getPages().map(async (page) => {
      const { lastModified } = await page.data.load()

      return {
        url: url(page.url),
        lastModified: lastModified ? new Date(lastModified) : undefined,
        changeFrequency: 'weekly',
        priority: 0.5,
      } as MetadataRoute.Sitemap[number]
    })
  )

  const posts = getPosts(blogSource.getPages(), blogAuthors)

  return [
    {
      url: url('/'),
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: url('/docs'),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: url('/blog'),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: url('/blog/tags'),
      changeFrequency: 'weekly',
      priority: 0.4,
    },
    ...posts.map((post) => ({
      url: url(post.url),
      lastModified: post.date,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...getTags(posts).map((tag) => ({
      url: url(tag.url),
      changeFrequency: 'weekly' as const,
      priority: 0.4,
    })),
    ...items.filter((v) => v !== undefined),
  ]
}
