import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  BlogAuthors,
  BlogBackLink,
  BlogBody,
  BlogDate,
  BlogDescription,
  BlogHeader,
  BlogPage,
  BlogPostNav,
  BlogTags,
  BlogTitle,
} from '@/components/fumadocs/blog'
import { findPost, getPosts } from '@/lib/fumadocs/blog'
import { createMetadata } from '@/lib/metadata'
import { blogAuthors, blogSource } from '@/lib/source'
import { getMDXComponents } from '@/mdx-components'

export default async function Page(props: PageProps<'/blog/[slug]'>) {
  const { slug } = await props.params
  const page = blogSource.getPage([slug])
  const found =
    page && findPost(getPosts(blogSource.getPages(), blogAuthors), page.url)
  if (!page || !found) notFound()

  const { post, newer, older } = found
  const { body: MDX, toc } = await page.data.load()

  return (
    <BlogPage toc={toc}>
      <BlogHeader>
        <BlogBackLink href='/blog' />
        <BlogTitle>{post.title}</BlogTitle>
        <BlogDescription>{post.description}</BlogDescription>
        <BlogAuthors authors={post.authors} />
        <BlogTags tags={post.tags} />
        {post.date && <BlogDate date={post.date} />}
      </BlogHeader>
      <BlogBody>
        <MDX components={getMDXComponents()} />
      </BlogBody>
      <BlogPostNav newer={newer} older={older} />
    </BlogPage>
  )
}

export function generateStaticParams() {
  return blogSource.getPages().map((page) => ({
    slug: page.slugs[0],
  }))
}

export async function generateMetadata(
  props: PageProps<'/blog/[slug]'>
): Promise<Metadata> {
  const { slug } = await props.params
  const page = blogSource.getPage([slug])
  if (!page) {
    return createMetadata({
      title: 'Not Found',
    })
  }

  return createMetadata({
    title: page.data.title,
    description: page.data.description,
  })
}
