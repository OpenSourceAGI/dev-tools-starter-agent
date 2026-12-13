import { useEffect, useState } from "react";
import { useNewsBlog } from "../../context";
import type { BlogAuthor, BlogPost } from "../../types";
import { formatDate, renderMarkdown } from "../../utils/markdown";
import { PostCard } from "./PostCard";

export interface BlogPostPageProps {
  slug: string;
  getPostHref?: (slug: string) => string;
  getIndexHref?: () => string;
  onNavigate?: (href: string) => void;
}

export function BlogPostPage({
  slug,
  getPostHref = (s) => `#/posts/${s}`,
  getIndexHref = () => "#/",
  onNavigate,
}: BlogPostPageProps) {
  const { storage } = useNewsBlog();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [author, setAuthor] = useState<BlogAuthor | null>(null);
  const [related, setRelated] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const found = await storage.getPost(slug);
      if (cancelled) return;
      if (!found || found.status !== "published") {
        setPost(null);
        setLoading(false);
        return;
      }
      const [auth, all] = await Promise.all([
        storage.getAuthor(found.authorId),
        storage.listPosts({ status: "published", limit: 12 }),
      ]);
      if (cancelled) return;
      setPost(found);
      setAuthor(auth);
      setRelated(
        all
          .filter((p) => p.id !== found.id)
          .filter(
            (p) =>
              p.categories.some((c) => found.categories.includes(c)) ||
              p.tags.some((t) => found.tags.includes(t)),
          )
          .slice(0, 3),
      );
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [storage, slug]);

  if (loading) {
    return <div className="nb-empty">Loading…</div>;
  }

  if (!post) {
    return (
      <div className="nb-public-main">
        <div className="nb-empty">
          <p>Post not found.</p>
          <a
            href={getIndexHref()}
            className="nb-btn nb-btn-secondary"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate(getIndexHref());
              }
            }}
          >
            Back to blogs
          </a>
        </div>
      </div>
    );
  }

  const html =
    post.contentFormat === "html"
      ? post.content
      : renderMarkdown(post.content);

  return (
    <div className="nb-shell">
      <header className="nb-public-header">
        <div className="nb-public-header-inner">
          <a
            href={getIndexHref()}
            className="text-sm text-brand-secondary"
            style={{ textDecoration: "none", fontWeight: 600 }}
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate(getIndexHref());
              }
            }}
          >
            ← Blogs
          </a>
        </div>
      </header>

      <main className="nb-public-main">
        <article className="nb-article">
          <div className="nb-chip-row" style={{ marginBottom: "0.75rem" }}>
            {post.categories.map((c) => (
              <span key={c} className="nb-chip">
                {c}
              </span>
            ))}
            {post.tags.map((t) => (
              <span key={t} className="nb-chip">
                #{t}
              </span>
            ))}
          </div>
          <h1 className="display-sm text-primary" style={{ margin: 0 }}>
            {post.title}
          </h1>
          <p className="text-md text-tertiary" style={{ margin: "0.75rem 0 0" }}>
            {post.excerpt}
          </p>
          <p className="text-sm text-quaternary" style={{ margin: "1rem 0 0" }}>
            {author ? `${author.name} · ` : null}
            {formatDate(post.publishedAt ?? post.createdAt)}
          </p>
          {post.coverImageUrl ? (
            <img className="nb-cover" src={post.coverImageUrl} alt="" />
          ) : null}
          {post.mediaUrl ? (
            <p className="text-sm">
              <a
                href={post.mediaUrl}
                className="text-brand-secondary"
                target="_blank"
                rel="noopener noreferrer"
              >
                Attached media
              </a>
            </p>
          ) : null}
          <div
            className="nb-prose"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </article>

        {related.length > 0 ? (
          <section style={{ marginTop: "3rem" }}>
            <h2 className="display-xs text-primary">Related posts</h2>
            <div className="nb-grid" style={{ marginTop: "1.25rem" }}>
              {related.map((p) => (
                <PostCard
                  key={p.id}
                  post={p}
                  href={getPostHref(p.slug)}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </section>
        ) : null}
      </main>
    </div>
  );
}
