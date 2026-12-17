import type {
  BlogAuthor,
  BlogPost,
  CreatePostInput,
  ListPostsOptions,
  UpdatePostInput,
} from "../types";
import { createId, nowIso, slugify, type BlogStorage } from "./types";

function matchesQuery(post: BlogPost, query?: string): boolean {
  if (!query?.trim()) return true;
  const q = query.trim().toLowerCase();
  return (
    post.title.toLowerCase().includes(q) ||
    post.excerpt.toLowerCase().includes(q) ||
    post.content.toLowerCase().includes(q) ||
    post.tags.some((t) => t.toLowerCase().includes(q)) ||
    post.categories.some((c) => c.toLowerCase().includes(q))
  );
}

export class MemoryStorage implements BlogStorage {
  private posts = new Map<string, BlogPost>();
  private authors = new Map<string, BlogAuthor>();

  constructor(seed?: { posts?: BlogPost[]; authors?: BlogAuthor[] }) {
    for (const author of seed?.authors ?? []) {
      this.authors.set(author.id, author);
    }
    for (const post of seed?.posts ?? []) {
      this.posts.set(post.id, post);
    }
  }

  async listPosts(options: ListPostsOptions = {}): Promise<BlogPost[]> {
    const status = options.status ?? "published";
    let items = [...this.posts.values()];
    if (status !== "all") {
      items = items.filter((p) => p.status === status);
    }
    if (options.category) {
      items = items.filter((p) => p.categories.includes(options.category!));
    }
    if (options.tag) {
      items = items.filter((p) => p.tags.includes(options.tag!));
    }
    items = items.filter((p) => matchesQuery(p, options.query));
    items.sort((a, b) => {
      const ad = a.publishedAt ?? a.createdAt;
      const bd = b.publishedAt ?? b.createdAt;
      return bd.localeCompare(ad);
    });
    const offset = options.offset ?? 0;
    const limit = options.limit ?? items.length;
    return items.slice(offset, offset + limit);
  }

  async getPost(idOrSlug: string): Promise<BlogPost | null> {
    const byId = this.posts.get(idOrSlug);
    if (byId) return byId;
    return [...this.posts.values()].find((p) => p.slug === idOrSlug) ?? null;
  }

  async createPost(input: CreatePostInput): Promise<BlogPost> {
    const id = createId("post");
    const stamp = nowIso();
    const post: BlogPost = {
      id,
      slug: input.slug?.trim() || slugify(input.title) || id,
      title: input.title,
      excerpt: input.excerpt ?? "",
      content: input.content ?? "",
      contentFormat: input.contentFormat ?? "markdown",
      status: input.status ?? "draft",
      authorId: input.authorId ?? "author_default",
      coverImageUrl: input.coverImageUrl,
      mediaUrl: input.mediaUrl,
      categories: input.categories ?? [],
      tags: input.tags ?? [],
      createdAt: stamp,
      updatedAt: stamp,
      publishedAt: input.status === "published" ? stamp : undefined,
    };
    this.posts.set(id, post);
    return post;
  }

  async updatePost(id: string, input: UpdatePostInput): Promise<BlogPost> {
    const existing = this.posts.get(id);
    if (!existing) throw new Error(`Post not found: ${id}`);
    const stamp = nowIso();
    const nextStatus = input.status ?? existing.status;
    const post: BlogPost = {
      ...existing,
      ...input,
      slug: input.slug?.trim() || existing.slug,
      categories: input.categories ?? existing.categories,
      tags: input.tags ?? existing.tags,
      updatedAt: stamp,
      publishedAt:
        nextStatus === "published"
          ? existing.publishedAt ?? stamp
          : existing.publishedAt,
      status: nextStatus,
    };
    this.posts.set(id, post);
    return post;
  }

  async deletePost(id: string): Promise<void> {
    this.posts.delete(id);
  }

  async listAuthors(): Promise<BlogAuthor[]> {
    return [...this.authors.values()];
  }

  async getAuthor(id: string): Promise<BlogAuthor | null> {
    return this.authors.get(id) ?? null;
  }

  async upsertAuthor(author: BlogAuthor): Promise<BlogAuthor> {
    this.authors.set(author.id, author);
    return author;
  }

  async listCategories(): Promise<string[]> {
    return uniqueFlat([...this.posts.values()].map((p) => p.categories));
  }

  async listTags(): Promise<string[]> {
    return uniqueFlat([...this.posts.values()].map((p) => p.tags));
  }
}

function uniqueFlat(lists: string[][]): string[] {
  return [...new Set(lists.flat())].sort((a, b) => a.localeCompare(b));
}
