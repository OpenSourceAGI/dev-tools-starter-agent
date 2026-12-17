import type { ReactNode } from "react";
import { useNewsBlog } from "../../context";
import { Button } from "../ui/Button";

export type AdminView = "posts" | "new" | "edit";

export interface AdminShellProps {
  view: AdminView;
  breadcrumbs: string[];
  onNavigate: (view: AdminView) => void;
  onOpenPublic?: () => void;
  children: ReactNode;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}

export function AdminShell({
  view,
  breadcrumbs,
  onNavigate,
  onOpenPublic,
  children,
  sidebarOpen,
  onToggleSidebar,
}: AdminShellProps) {
  const { config, session, logout, theme, setTheme } = useNewsBlog();

  return (
    <div className="nb-admin-layout">
      <aside className={`nb-sidebar border-secondary${sidebarOpen ? " is-open" : ""}`}>
        <div className="nb-sidebar-brand">
          <span
            aria-hidden
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "var(--nb-bg-brand-solid)",
              display: "inline-grid",
              placeItems: "center",
              color: "white",
              fontWeight: 700,
              fontSize: 14,
            }}
          >
            NB
          </span>
          <span>{config.adminTitle}</span>
        </div>
        <nav className="nb-sidebar-nav">
          <button
            type="button"
            className={`nb-nav-item${view === "posts" || view === "edit" ? " is-active" : ""}`}
            onClick={() => onNavigate("posts")}
          >
            Posts
          </button>
          <button
            type="button"
            className={`nb-nav-item${view === "new" ? " is-active" : ""}`}
            onClick={() => onNavigate("new")}
          >
            New post
          </button>
          {onOpenPublic ? (
            <button type="button" className="nb-nav-item" onClick={onOpenPublic}>
              View site
            </button>
          ) : null}
        </nav>
        <div style={{ marginTop: "auto", padding: "0.75rem" }}>
          <p className="text-xs text-quaternary" style={{ margin: "0 0 0.5rem" }}>
            {session.displayName ?? "Admin"}
          </p>
          <Button variant="secondary" onClick={() => void logout()} style={{ width: "100%" }}>
            Log out
          </Button>
        </div>
      </aside>

      <div className="nb-admin-main">
        <header className="nb-header">
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            {onToggleSidebar ? (
              <Button variant="secondary" onClick={onToggleSidebar} aria-label="Toggle sidebar">
                ☰
              </Button>
            ) : null}
            <nav className="nb-breadcrumb" aria-label="Breadcrumb">
              <span>{config.siteName}</span>
              {breadcrumbs.map((crumb, i) => (
                <span key={`${crumb}-${i}`}>
                  <span aria-hidden> / </span>
                  {i === breadcrumbs.length - 1 ? <strong>{crumb}</strong> : crumb}
                </span>
              ))}
            </nav>
          </div>
          <div className="nb-actions">
            <Button
              variant="secondary"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? "Light" : "Dark"}
            </Button>
          </div>
        </header>
        <div className="nb-content">{children}</div>
      </div>
    </div>
  );
}
