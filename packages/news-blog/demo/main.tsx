import { StrictMode, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AdminApp,
  BlogIndex,
  BlogPostPage,
  NewsBlogProvider,
  PasswordAuthAdapter,
  LocalStorageStorage,
  SEED_POSTS,
  DEFAULT_AUTHOR,
} from "../src";
import "../src/styles/tokens.css";

type Route =
  | { name: "index" }
  | { name: "post"; slug: string }
  | { name: "admin" };

function parseHash(hash: string): Route {
  const raw = hash.replace(/^#/, "") || "/";
  const path = raw.startsWith("/") ? raw : `/${raw}`;
  if (path === "/admin" || path.startsWith("/admin/")) return { name: "admin" };
  const post = path.match(/^\/posts\/([^/]+)\/?$/);
  if (post) return { name: "post", slug: decodeURIComponent(post[1]) };
  return { name: "index" };
}

function useHashRoute() {
  const [route, setRoute] = useState<Route>(() =>
    parseHash(window.location.hash),
  );

  useEffect(() => {
    const onHash = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const navigate = (href: string) => {
    if (href.startsWith("#")) {
      window.location.hash = href.slice(1);
    } else {
      window.location.hash = href;
    }
  };

  return { route, navigate };
}

function DemoApp() {
  const { route, navigate } = useHashRoute();
  const storage = useMemo(
    () =>
      new LocalStorageStorage({
        seed: { posts: SEED_POSTS, authors: [DEFAULT_AUTHOR] },
      }),
    [],
  );
  const auth = useMemo(
    () => new PasswordAuthAdapter({ password: "admin" }),
    [],
  );

  return (
    <NewsBlogProvider
      storage={storage}
      auth={auth}
      config={{
        siteName: "News Blog Demo",
        adminTitle: "Blog Admin",
        adminPassword: "admin",
      }}
    >
      <div
        style={{
          position: "fixed",
          right: 16,
          bottom: 16,
          zIndex: 50,
          display: "flex",
          gap: 8,
        }}
      >
        <a
          href="#/"
          className="nb-btn nb-btn-secondary"
          style={{ textDecoration: "none" }}
          onClick={(e) => {
            e.preventDefault();
            navigate("#/");
          }}
        >
          Blog
        </a>
        <a
          href="#/admin"
          className="nb-btn nb-btn-primary"
          style={{ textDecoration: "none" }}
          onClick={(e) => {
            e.preventDefault();
            navigate("#/admin");
          }}
        >
          Admin
        </a>
      </div>

      {route.name === "admin" ? (
        <AdminApp onOpenPublic={() => navigate("#/")} />
      ) : route.name === "post" ? (
        <BlogPostPage
          slug={route.slug}
          onNavigate={navigate}
          getPostHref={(slug) => `#/posts/${slug}`}
          getIndexHref={() => "#/"}
        />
      ) : (
        <BlogIndex
          onNavigate={navigate}
          getPostHref={(slug) => `#/posts/${slug}`}
        />
      )}
    </NewsBlogProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <DemoApp />
  </StrictMode>,
);
