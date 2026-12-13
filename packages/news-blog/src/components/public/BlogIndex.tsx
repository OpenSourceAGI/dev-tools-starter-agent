import { useEffect, useState } from "react";
import { useNewsBlog } from "../../context";
import type { BlogPost } from "../../types";
import { Input } from "../ui/Input";
import { PostCard } from "./PostCard";

export interface BlogIndexProps {
  /** Build a public post URL from slug */
  getPostHref?: (slug: string) => string;
  onNavigate?: (href: string) => void;
  layout?: "grid" | "list";
}

export function BlogIndex({
  getPostHref = (slug) => `#/posts/${slug}`,
  onNavigate,
  layout = "grid",
}: BlogIndexProps) {
  const { storage, revision, config } = useNewsBlog();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | undefined>();
  const [category, setCategory] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const [list, tagList, catList] = await Promise.all([
        storage.listPosts({ status: "published", query, tag, category }),
        storage.listTags(),
        storage.listCategories(),
      ]);
      if (!cancelled) {
        setPosts(list);
        setTags(tagList);
        setCategories(catList);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [storage, query, tag, category, revision]);

  return (
    <div className="nb-shell">
      <header className="nb-public-header">
        <div className="nb-public-header-inner">
          <div>
            <p className="text-sm text-quaternary" style={{ margin: 0 }}>
              {config.siteName}
            </p>
            <h1 className="display-sm text-primary" style={{ margin: "0.15rem 0 0" }}>
              Blogs
            </h1>
          </div>
          <div className="nb-search">
            <span className="nb-search-icon" aria-hidden>
              ⌕
            </span>
            <Input
              placeholder="Search posts…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search posts"
            />
          </div>
        </div>
      </header>

      <main className="nb-public-main">
        <div className="nb-toolbar">
          <div className="nb-chip-row">
            <button
              type="button"
              className={`nb-chip${category || tag ? "" : ""}`}
              onClick={() => {
                setCategory(undefined);
                setTag(undefined);
              }}
              style={{ cursor: "pointer" }}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className="nb-chip"
                onClick={() => {
                  setCategory(c);
                  setTag(undefined);
                }}
                style={{
                  cursor: "pointer",
                  outline: category === c ? "2px solid var(--nb-border-brand)" : undefined,
                }}
              >
                {c}
              </button>
            ))}
            {tags.map((t) => (
              <button
                key={t}
                type="button"
                className="nb-chip"
                onClick={() => {
                  setTag(t);
                  setCategory(undefined);
                }}
                style={{
                  cursor: "pointer",
                  outline: tag === t ? "2px solid var(--nb-border-brand)" : undefined,
                }}
              >
                #{t}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="nb-empty text-tertiary">Loading…</div>
        ) : posts.length === 0 ? (
          <div className="nb-empty">No published posts match your filters.</div>
        ) : layout === "list" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                href={getPostHref(post.slug)}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ) : (
          <div className="nb-grid">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                href={getPostHref(post.slug)}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
