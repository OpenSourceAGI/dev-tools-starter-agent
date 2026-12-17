import type { BlogPost } from "../../types";
import { formatDate } from "../../utils/markdown";

export interface PostCardProps {
  post: BlogPost;
  href: string;
  onNavigate?: (href: string) => void;
}

export function PostCard({ post, href, onNavigate }: PostCardProps) {
  return (
    <a
      className="nb-post-card rounded-xl ring-secondary"
      href={href}
      onClick={(e) => {
        if (onNavigate) {
          e.preventDefault();
          onNavigate(href);
        }
      }}
    >
      <div className="nb-post-card-preview">
        {post.coverImageUrl ? (
          <img src={post.coverImageUrl} alt="" loading="lazy" />
        ) : (
          <div className="nb-post-card-preview-fallback">Preview</div>
        )}
      </div>
      <div className="nb-post-card-body">
        <div className="nb-chip-row">
          {post.categories.slice(0, 2).map((c) => (
            <span key={c} className="nb-chip">
              {c}
            </span>
          ))}
        </div>
        <h3 className="text-md text-primary" style={{ fontWeight: 600, margin: 0 }}>
          {post.title}
        </h3>
        <p className="text-sm text-tertiary" style={{ margin: 0, flex: 1 }}>
          {post.excerpt}
        </p>
        <p className="text-xs text-quaternary" style={{ margin: 0 }}>
          {formatDate(post.publishedAt ?? post.createdAt)}
        </p>
      </div>
    </a>
  );
}
