import type { Metadata } from 'next'
import { BlogHeader, BlogTagCards, BlogTitle } from '@/components/fumadocs/blog'
import { getPosts, getTags } from '@/lib/fumadocs/blog'
import { createMetadata } from '@/lib/metadata'
import { blogSource } from '@/lib/source'

export default function Page() {
  const tags = getTags(getPosts(blogSource.getPages()))

  return (
    <div className='mx-auto flex w-full max-w-(--fd-layout-width) flex-col gap-4 px-4 py-12'>
      <BlogHeader>
        <BlogTitle>All Tags</BlogTitle>
      </BlogHeader>
      <BlogTagCards tags={tags} />
    </div>
  )
}

export function generateMetadata(): Metadata {
  return createMetadata({
    title: 'Blog Tags',
    description: 'Browse Dev Tools blog posts by tag.',
  })
}
