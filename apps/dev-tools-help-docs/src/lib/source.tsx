import { blog, docs } from 'fumadocs-mdx:collections/server'
import {
  type InferMetaType,
  type InferPageType,
  type LoaderPlugin,
  loader,
} from 'fumadocs-core/source'
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons'
import { toFumadocsSource } from 'fumadocs-mdx/runtime/server'
import { openapiPlugin } from 'fumadocs-openapi/server'
import type { BlogAuthor } from '@/lib/fumadocs/blog'

export const source = loader({
  baseUrl: '/docs',
  plugins: [pageTreeCodeTitles(), lucideIconsPlugin(), openapiPlugin()],
  source: docs.toFumadocsSource(),
})

// `defineCollections` doc entries are a page array. Only `defineDocs` adds
// `toFumadocsSource()`, so the blog loader builds the source from that array.
export const blogSource = loader({
  baseUrl: '/blog',
  source: toFumadocsSource(blog, []),
})

export const blogAuthors: Record<string, BlogAuthor> = {
  opensourceagi: {
    name: 'Open Source AGI',
    title: 'Documentation',
    url: 'https://github.com/OpenSourceAGI',
    image: 'https://avatars.githubusercontent.com/u/228143132?v=4',
  },
}

function pageTreeCodeTitles(): LoaderPlugin {
  return {
    transformPageTree: {
      file(node) {
        if (
          typeof node.name === 'string' &&
          (node.name.endsWith('()') || node.name.match(/^<\w+ \/>$/))
        ) {
          return {
            ...node,
            name: <code className='text-[0.8125rem]'>{node.name}</code>,
          }
        }
        return node
      },
    },
  }
}

export type Page = InferPageType<typeof source>
export type Meta = InferMetaType<typeof source>
