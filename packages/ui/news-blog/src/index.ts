export type {
  BlogAuthor,
  BlogPost,
  CreatePostInput,
  ListPostsOptions,
  NewsBlogConfig,
  PostStatus,
  UpdatePostInput,
} from "./types";

export type { BlogStorage } from "./storage/types";
export { slugify, createId, nowIso } from "./storage/types";
export { MemoryStorage } from "./storage/memory";
export { LocalStorageStorage } from "./storage/local-storage";

export type { AuthAdapter, AuthSession } from "./auth/types";
export { PasswordAuthAdapter } from "./auth/password";

export {
  NewsBlogProvider,
  useNewsBlog,
  type NewsBlogProviderProps,
  type NewsBlogContextValue,
  type ThemeMode,
} from "./context";

export { BlogIndex, type BlogIndexProps } from "./components/public/BlogIndex";
export {
  BlogPostPage,
  type BlogPostPageProps,
} from "./components/public/BlogPostPage";
export { PostCard, type PostCardProps } from "./components/public/PostCard";

export { AdminApp, type AdminAppProps } from "./components/admin/AdminApp";
export {
  AdminShell,
  type AdminShellProps,
  type AdminView,
} from "./components/admin/AdminShell";
export { LoginForm } from "./components/admin/LoginForm";
export { PostList, type PostListProps } from "./components/admin/PostList";
export { PostEditor, type PostEditorProps } from "./components/admin/PostEditor";

export { Button, type ButtonProps } from "./components/ui/Button";
export { Input, Textarea, Select, Field } from "./components/ui/Input";

export { DEFAULT_AUTHOR, SEED_POSTS } from "./seed";
export { renderMarkdown, formatDate } from "./utils/markdown";
