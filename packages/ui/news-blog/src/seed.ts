import type { BlogAuthor, BlogPost } from "./types";

export const DEFAULT_AUTHOR: BlogAuthor = {
  id: "author_default",
  name: "Alex Writer",
  bio: "Editor at News Blog",
  avatarUrl: undefined,
};

export const SEED_POSTS: BlogPost[] = [
  {
    id: "post_welcome",
    slug: "welcome-to-news-blog",
    title: "Welcome to News Blog",
    excerpt:
      "A reusable React package for public blogs and Untitled UI–styled admin.",
    content: `# Welcome to News Blog

Ship a public blog and admin panel from one package.

## Features

- Blog index with search and tags
- Readable article pages with related posts
- Admin CRUD with draft / publish
- Pluggable storage and auth

Use **markdown** in the editor, or switch to HTML.`,
    contentFormat: "markdown",
    status: "published",
    authorId: "author_default",
    coverImageUrl:
      "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&q=80",
    categories: ["Product"],
    tags: ["intro", "react"],
    createdAt: "2026-03-01T10:00:00.000Z",
    updatedAt: "2026-03-01T10:00:00.000Z",
    publishedAt: "2026-03-01T10:00:00.000Z",
  },
  {
    id: "post_theming",
    slug: "theming-with-semantic-tokens",
    title: "Theming with semantic tokens",
    excerpt:
      "Map Untitled UI–style tokens like bg-primary and text-secondary in your host app.",
    content: `## Semantic tokens

Import \`news-blog/styles.css\` and toggle \`.light-mode\` / \`.dark-mode\` on the root.

Override CSS variables such as \`--nb-bg-brand-solid\` to match your brand.

### Tailwind-friendly

Class names mirror Untitled UI semantics so you can map them in Tailwind theme config if preferred.`,
    contentFormat: "markdown",
    status: "published",
    authorId: "author_default",
    coverImageUrl:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&q=80",
    categories: ["Design"],
    tags: ["theme", "css"],
    createdAt: "2026-03-05T12:00:00.000Z",
    updatedAt: "2026-03-05T12:00:00.000Z",
    publishedAt: "2026-03-05T12:00:00.000Z",
  },
  {
    id: "post_storage",
    slug: "pluggable-storage",
    title: "Pluggable storage adapters",
    excerpt:
      "Start with in-memory or localStorage, then swap in JSON files or your database.",
    content: `## Storage

Implement \`BlogStorage\` with \`listPosts\`, \`getPost\`, \`createPost\`, \`updatePost\`, and \`deletePost\`.

The demo uses \`LocalStorageStorage\`. For Node, wrap \`MemoryStorage\` and persist JSON to disk.`,
    contentFormat: "markdown",
    status: "published",
    authorId: "author_default",
    categories: ["Engineering"],
    tags: ["storage", "adapters"],
    createdAt: "2026-03-08T09:00:00.000Z",
    updatedAt: "2026-03-08T09:00:00.000Z",
    publishedAt: "2026-03-08T09:00:00.000Z",
  },
  {
    id: "post_draft",
    slug: "draft-post-example",
    title: "Draft post example",
    excerpt: "This post is a draft — visible only in admin until published.",
    content: "Draft body — publish from the admin panel.",
    contentFormat: "markdown",
    status: "draft",
    authorId: "author_default",
    categories: ["Internal"],
    tags: ["draft"],
    createdAt: "2026-03-10T08:00:00.000Z",
    updatedAt: "2026-03-10T08:00:00.000Z",
  },
];
