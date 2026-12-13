import { useState } from "react";
import { useNewsBlog } from "../../context";
import { AdminShell, type AdminView } from "./AdminShell";
import { LoginForm } from "./LoginForm";
import { PostEditor } from "./PostEditor";
import { PostList } from "./PostList";

export interface AdminAppProps {
  onOpenPublic?: () => void;
}

export function AdminApp({ onOpenPublic }: AdminAppProps) {
  const { session } = useNewsBlog();
  const [view, setView] = useState<AdminView>("posts");
  const [editId, setEditId] = useState<string | undefined>();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!session.authenticated) {
    return <LoginForm />;
  }

  const breadcrumbs =
    view === "new"
      ? ["Admin", "Posts", "New"]
      : view === "edit"
        ? ["Admin", "Posts", "Edit"]
        : ["Admin", "Posts"];

  return (
    <AdminShell
      view={view}
      breadcrumbs={breadcrumbs}
      onNavigate={(next) => {
        setView(next);
        if (next !== "edit") setEditId(undefined);
        setSidebarOpen(false);
      }}
      onOpenPublic={onOpenPublic}
      sidebarOpen={sidebarOpen}
      onToggleSidebar={() => setSidebarOpen((v) => !v)}
    >
      {view === "posts" ? (
        <PostList
          onCreate={() => setView("new")}
          onEdit={(id) => {
            setEditId(id);
            setView("edit");
          }}
        />
      ) : (
        <PostEditor
          postId={view === "edit" ? editId : undefined}
          onDone={() => {
            setView("posts");
            setEditId(undefined);
          }}
          onCancel={() => {
            setView("posts");
            setEditId(undefined);
          }}
        />
      )}
    </AdminShell>
  );
}
