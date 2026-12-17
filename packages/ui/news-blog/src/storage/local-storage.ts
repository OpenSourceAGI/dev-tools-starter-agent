import type {
  BlogAuthor,
  BlogPost,
  CreatePostInput,
  ListPostsOptions,
  UpdatePostInput,
} from "../types";
import { MemoryStorage } from "./memory";
import type { BlogStorage } from "./types";

/**
 * Browser JSON persistence via `localStorage`.
 * For Node/file demos, wrap MemoryStorage and serialize to disk yourself.
 */
export class LocalStorageStorage implements BlogStorage {
  private memory: MemoryStorage;
  private key: string;

  constructor(options?: {
    key?: string;
    seed?: { posts?: BlogPost[]; authors?: BlogAuthor[] };
  }) {
    this.key = options?.key ?? "news-blog:v1";
    const loaded = this.read();
    this.memory = new MemoryStorage(
      loaded ?? {
        posts: options?.seed?.posts,
        authors: options?.seed?.authors,
      },
    );
    if (!loaded && options?.seed) {
      void this.persist();
    }
  }

  private read(): { posts: BlogPost[]; authors: BlogAuthor[] } | null {
    if (typeof localStorage === "undefined") return null;
    try {
      const raw = localStorage.getItem(this.key);
      if (!raw) return null;
      return JSON.parse(raw) as { posts: BlogPost[]; authors: BlogAuthor[] };
    } catch {
      return null;
    }
  }

  private async persist(): Promise<void> {
    if (typeof localStorage === "undefined") return;
    const posts = await this.memory.listPosts({ status: "all" });
    const authors = await this.memory.listAuthors();
    localStorage.setItem(this.key, JSON.stringify({ posts, authors }));
  }

  async listPosts(options?: ListPostsOptions): Promise<BlogPost[]> {
    return this.memory.listPosts(options);
  }

  async getPost(idOrSlug: string): Promise<BlogPost | null> {
    return this.memory.getPost(idOrSlug);
  }

  async createPost(input: CreatePostInput): Promise<BlogPost> {
    const post = await this.memory.createPost(input);
    await this.persist();
    return post;
  }

  async updatePost(id: string, input: UpdatePostInput): Promise<BlogPost> {
    const post = await this.memory.updatePost(id, input);
    await this.persist();
    return post;
  }

  async deletePost(id: string): Promise<void> {
    await this.memory.deletePost(id);
    await this.persist();
  }

  async listAuthors(): Promise<BlogAuthor[]> {
    return this.memory.listAuthors();
  }

  async getAuthor(id: string): Promise<BlogAuthor | null> {
    return this.memory.getAuthor(id);
  }

  async upsertAuthor(author: BlogAuthor): Promise<BlogAuthor> {
    const result = await this.memory.upsertAuthor(author);
    await this.persist();
    return result;
  }

  async listCategories(): Promise<string[]> {
    return this.memory.listCategories();
  }

  async listTags(): Promise<string[]> {
    return this.memory.listTags();
  }
}
