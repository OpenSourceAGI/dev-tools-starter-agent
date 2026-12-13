import { useEffect, useState, type FormEvent } from "react";
import { useNewsBlog } from "../../context";
import type { BlogPost, PostStatus } from "../../types";
import { Button } from "../ui/Button";
import { Field, Input, Select, Textarea } from "../ui/Input";

export interface PostEditorProps {
  postId?: string;
  onDone: () => void;
  onCancel: () => void;
}

export function PostEditor({ postId, onDone, onCancel }: PostEditorProps) {
  const { storage, bump, config } = useNewsBlog();
  const [loading, setLoading] = useState(Boolean(postId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [contentFormat, setContentFormat] = useState<"markdown" | "html">("markdown");
  const [status, setStatus] = useState<PostStatus>("draft");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [categories, setCategories] = useState("");
  const [tags, setTags] = useState("");

  useEffect(() => {
    if (!postId) return;
    let cancelled = false;
    (async () => {
      const post = await storage.getPost(postId);
      if (cancelled) return;
      if (!post) {
        setError("Post not found");
        setLoading(false);
        return;
      }
      applyPost(post);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [postId, storage]);

  function applyPost(post: BlogPost) {
    setTitle(post.title);
    setSlug(post.slug);
    setExcerpt(post.excerpt);
    setContent(post.content);
    setContentFormat(post.contentFormat);
    setStatus(post.status);
    setCoverImageUrl(post.coverImageUrl ?? "");
    setMediaUrl(post.mediaUrl ?? "");
    setCategories(post.categories.join(", "));
    setTags(post.tags.join(", "));
  }

  function parseList(value: string): string[] {
    return value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  async function onSubmit(e: FormEvent, nextStatus?: PostStatus) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      title,
      slug: slug || undefined,
      excerpt,
      content,
      contentFormat,
      status: nextStatus ?? status,
      coverImageUrl: coverImageUrl || undefined,
      mediaUrl: mediaUrl || undefined,
      categories: parseList(categories),
      tags: parseList(tags),
      authorId: config.defaultAuthor?.id,
    };
    try {
      if (postId) {
        await storage.updatePost(postId, payload);
      } else {
        await storage.createPost(payload);
      }
      bump();
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="nb-empty">Loading post…</div>;
  }

  return (
    <form
      className="nb-card rounded-xl ring-secondary"
      style={{ padding: "1.25rem", maxWidth: 880 }}
      onSubmit={(e) => void onSubmit(e)}
    >
      <div className="nb-toolbar">
        <div>
          <h2 className="display-xs text-primary" style={{ margin: 0 }}>
            {postId ? "Edit post" : "Create post"}
          </h2>
          <p className="text-sm text-tertiary" style={{ margin: "0.25rem 0 0" }}>
            Markdown or HTML body, draft/publish, and media URL fields.
          </p>
        </div>
      </div>

      <Field label="Title">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
      </Field>
      <Field label="Slug" hint="Leave blank to auto-generate from the title.">
        <Input value={slug} onChange={(e) => setSlug(e.target.value)} />
      </Field>
      <Field label="Excerpt">
        <Input value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
      </Field>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))",
          gap: "1rem",
        }}
      >
        <Field label="Content format">
          <Select
            value={contentFormat}
            onChange={(e) =>
              setContentFormat(e.target.value as "markdown" | "html")
            }
          >
            <option value="markdown">Markdown</option>
            <option value="html">HTML / rich text</option>
          </Select>
        </Field>
        <Field label="Status">
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value as PostStatus)}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </Select>
        </Field>
      </div>

      <Field label="Body">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />
      </Field>

      <Field label="Cover image URL">
        <Input
          value={coverImageUrl}
          onChange={(e) => setCoverImageUrl(e.target.value)}
          placeholder="https://…"
        />
      </Field>
      <Field label="Media URL" hint="Optional attachment or embed source.">
        <Input
          value={mediaUrl}
          onChange={(e) => setMediaUrl(e.target.value)}
          placeholder="https://…"
        />
      </Field>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))",
          gap: "1rem",
        }}
      >
        <Field label="Categories" hint="Comma-separated">
          <Input value={categories} onChange={(e) => setCategories(e.target.value)} />
        </Field>
        <Field label="Tags" hint="Comma-separated">
          <Input value={tags} onChange={(e) => setTags(e.target.value)} />
        </Field>
      </div>

      {error ? (
        <p className="text-sm" style={{ color: "var(--nb-bg-error-solid)" }}>
          {error}
        </p>
      ) : null}

      <div className="nb-actions" style={{ marginTop: "0.5rem" }}>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </Button>
        <Button
          type="button"
          disabled={saving}
          onClick={(e) => void onSubmit(e as unknown as FormEvent, "published")}
        >
          Save & publish
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
