import type { Metadata } from 'next'
import { BlogCards } from '@/components/fumadocs/blog'
import { getPosts } from '@/lib/fumadocs/blog'
import { createMetadata } from '@/lib/metadata'
import { blogAuthors, blogSource } from '@/lib/source'

export default function Page() {
  return (
    <div className='mx-auto w-full max-w-(--fd-layout-width) px-4 py-12'>
      <BlogCards posts={getPosts(blogSource.getPages(), blogAuthors)} />
    </div>
  )
}

export function generateMetadata(): Metadata {
  return createMetadata({
    title: 'Blog',
    description: 'Notes from the Dev Tools documentation site.',
  })
}
