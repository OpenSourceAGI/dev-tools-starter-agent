import { describe, expect, it } from "vitest";
import { MemoryStorage } from "../src/storage/memory";
import { DEFAULT_AUTHOR, SEED_POSTS } from "../src/seed";

describe("MemoryStorage", () => {
  it("lists published posts and filters by query", async () => {
    const storage = new MemoryStorage({
      posts: SEED_POSTS,
      authors: [DEFAULT_AUTHOR],
    });
    const published = await storage.listPosts({ status: "published" });
    expect(published.every((p) => p.status === "published")).toBe(true);
    expect(published.length).toBeGreaterThan(0);

    const themed = await storage.listPosts({
      status: "published",
      query: "semantic",
    });
    expect(themed.some((p) => p.slug === "theming-with-semantic-tokens")).toBe(
      true,
    );
  });

  it("creates, updates, and deletes posts", async () => {
    const storage = new MemoryStorage({ authors: [DEFAULT_AUTHOR] });
    const created = await storage.createPost({
      title: "Hello World",
      content: "# Hi",
      status: "draft",
      tags: ["test"],
    });
    expect(created.slug).toBe("hello-world");
    expect(created.status).toBe("draft");

    const updated = await storage.updatePost(created.id, {
      status: "published",
      title: "Hello World!",
    });
    expect(updated.status).toBe("published");
    expect(updated.publishedAt).toBeTruthy();

    await storage.deletePost(created.id);
    expect(await storage.getPost(created.id)).toBeNull();
  });

  it("resolves posts by slug", async () => {
    const storage = new MemoryStorage({ posts: SEED_POSTS });
    const post = await storage.getPost("welcome-to-news-blog");
    expect(post?.title).toBe("Welcome to News Blog");
  });
});
