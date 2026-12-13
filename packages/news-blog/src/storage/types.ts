import type {
  BlogAuthor,
  BlogPost,
  CreatePostInput,
  ListPostsOptions,
  UpdatePostInput,
} from "../types";

/**
 * Pluggable persistence for posts and authors.
 * Swap MemoryStorage / LocalStorageStorage / your own JSON or DB adapter.
 */
export interface BlogStorage {
  listPosts(options?: ListPostsOptions): Promise<BlogPost[]>;
  getPost(idOrSlug: string): Promise<BlogPost | null>;
  createPost(input: CreatePostInput): Promise<BlogPost>;
  updatePost(id: string, input: UpdatePostInput): Promise<BlogPost>;
  deletePost(id: string): Promise<void>;
  listAuthors(): Promise<BlogAuthor[]>;
  getAuthor(id: string): Promise<BlogAuthor | null>;
  upsertAuthor(author: BlogAuthor): Promise<BlogAuthor>;
  listCategories(): Promise<string[]>;
  listTags(): Promise<string[]>;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function createId(prefix = "post"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}
