import { useState, type FormEvent } from "react";
import { useNewsBlog } from "../../context";
import { Button } from "../ui/Button";
import { Field, Input } from "../ui/Input";

export function LoginForm() {
  const { login, config } = useNewsBlog();
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("Admin");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      await login(password, username);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="nb-login">
      <form className="nb-card nb-login-card rounded-xl ring-secondary" onSubmit={onSubmit}>
        <h1 className="display-xs text-primary" style={{ marginTop: 0 }}>
          {config.adminTitle}
        </h1>
        <p className="text-sm text-tertiary">
          Sign in to manage posts. Demo password defaults to <code>admin</code>.
        </p>
        <Field label="Display name">
          <Input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
        </Field>
        <Field label="Password">
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </Field>
        {error ? (
          <p className="text-sm" style={{ color: "var(--nb-bg-error-solid)" }}>
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={pending} style={{ width: "100%" }}>
          {pending ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </div>
  );
}
