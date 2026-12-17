export type PostStatus = "draft" | "published";

export interface BlogAuthor {
  id: string;
  name: string;
  avatarUrl?: string;
  bio?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  /** Markdown or plain HTML/rich-text body */
  content: string;
  contentFormat: "markdown" | "html";
  status: PostStatus;
  authorId: string;
  coverImageUrl?: string;
  mediaUrl?: string;
  categories: string[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface CreatePostInput {
  title: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  contentFormat?: "markdown" | "html";
  status?: PostStatus;
  authorId?: string;
  coverImageUrl?: string;
  mediaUrl?: string;
  categories?: string[];
  tags?: string[];
}

export type UpdatePostInput = Partial<CreatePostInput>;

export interface ListPostsOptions {
  status?: PostStatus | "all";
  query?: string;
  category?: string;
  tag?: string;
  limit?: number;
  offset?: number;
}

export interface NewsBlogConfig {
  siteName?: string;
  adminTitle?: string;
  defaultAuthor?: BlogAuthor;
  /** Default password for PasswordAuthAdapter when env is unavailable */
  adminPassword?: string;
}
