import { useEffect, useState } from "react";
import { useNewsBlog } from "../../context";
import type { BlogPost } from "../../types";
import { formatDate } from "../../utils/markdown";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";

export interface PostListProps {
  onCreate: () => void;
  onEdit: (id: string) => void;
}

export function PostList({ onCreate, onEdit }: PostListProps) {
  const { storage, revision, bump } = useNewsBlog();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const list = await storage.listPosts({ status: "all", query });
      if (!cancelled) {
        setPosts(list);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [storage, query, revision]);

  async function onDelete(id: string, title: string) {
    if (!confirm(`Delete “${title}”?`)) return;
    await storage.deletePost(id);
    bump();
  }

  return (
    <div>
      <div className="nb-toolbar">
        <div>
          <h2 className="display-xs text-primary" style={{ margin: 0 }}>
            Posts
          </h2>
          <p className="text-sm text-tertiary" style={{ margin: "0.25rem 0 0" }}>
            Create, edit, draft, and publish blog posts.
          </p>
        </div>
        <div className="nb-actions">
          <div className="nb-search">
            <span className="nb-search-icon" aria-hidden>
              ⌕
            </span>
            <Input
              placeholder="Search…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <Button onClick={onCreate}>New post</Button>
        </div>
      </div>

      <div className="nb-card rounded-xl ring-secondary" style={{ overflow: "hidden" }}>
        <table className="nb-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="text-tertiary">
                  Loading…
                </td>
              </tr>
            ) : posts.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-tertiary">
                  No posts yet.
                </td>
              </tr>
            ) : (
              posts.map((post) => (
                <tr key={post.id}>
                  <td>
                    <div className="text-sm text-primary" style={{ fontWeight: 600 }}>
                      {post.title}
                    </div>
                    <div className="text-xs text-quaternary">/{post.slug}</div>
                  </td>
                  <td>
                    <span
                      className={`nb-status ${
                        post.status === "published"
                          ? "nb-status-published"
                          : "nb-status-draft"
                      }`}
                    >
                      {post.status}
                    </span>
                  </td>
                  <td className="text-tertiary">{formatDate(post.updatedAt)}</td>
                  <td>
                    <div className="nb-actions">
                      <Button variant="secondary" onClick={() => onEdit(post.id)}>
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => void onDelete(post.id, post.title)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
