import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AuthAdapter, AuthSession } from "./auth/types";
import { PasswordAuthAdapter } from "./auth/password";
import { DEFAULT_AUTHOR, SEED_POSTS } from "./seed";
import { LocalStorageStorage } from "./storage/local-storage";
import type { BlogStorage } from "./storage/types";
import type { NewsBlogConfig } from "./types";

export type ThemeMode = "light" | "dark";

export interface NewsBlogContextValue {
  storage: BlogStorage;
  auth: AuthAdapter;
  session: AuthSession;
  refreshSession: () => Promise<void>;
  login: (password: string, username?: string) => Promise<void>;
  logout: () => Promise<void>;
  config: Required<Pick<NewsBlogConfig, "siteName" | "adminTitle">> & NewsBlogConfig;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  revision: number;
  bump: () => void;
}

const NewsBlogContext = createContext<NewsBlogContextValue | null>(null);

export interface NewsBlogProviderProps {
  children: ReactNode;
  storage?: BlogStorage;
  auth?: AuthAdapter;
  config?: NewsBlogConfig;
  theme?: ThemeMode;
  className?: string;
}

export function NewsBlogProvider({
  children,
  storage: storageProp,
  auth: authProp,
  config: configProp,
  theme: themeProp,
  className,
}: NewsBlogProviderProps) {
  const storage = useMemo(
    () =>
      storageProp ??
      new LocalStorageStorage({
        seed: { posts: SEED_POSTS, authors: [DEFAULT_AUTHOR] },
      }),
    [storageProp],
  );

  const auth = useMemo(
    () =>
      authProp ??
      new PasswordAuthAdapter({ password: configProp?.adminPassword }),
    [authProp, configProp?.adminPassword],
  );

  const config = useMemo(
    () => ({
      siteName: "News Blog",
      adminTitle: "Blog Admin",
      defaultAuthor: DEFAULT_AUTHOR,
      ...configProp,
    }),
    [configProp],
  );

  const [session, setSession] = useState<AuthSession>({ authenticated: false });
  const [theme, setTheme] = useState<ThemeMode>(themeProp ?? "light");
  const [revision, setRevision] = useState(0);

  const refreshSession = useCallback(async () => {
    setSession(await auth.getSession());
  }, [auth]);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  useEffect(() => {
    if (config.defaultAuthor) {
      void storage.upsertAuthor(config.defaultAuthor);
    }
  }, [storage, config.defaultAuthor]);

  const login = useCallback(
    async (password: string, username?: string) => {
      const next = await auth.login({ password, username });
      setSession(next);
    },
    [auth],
  );

  const logout = useCallback(async () => {
    await auth.logout();
    setSession({ authenticated: false });
  }, [auth]);

  const bump = useCallback(() => setRevision((n) => n + 1), []);

  const value = useMemo<NewsBlogContextValue>(
    () => ({
      storage,
      auth,
      session,
      refreshSession,
      login,
      logout,
      config,
      theme,
      setTheme,
      revision,
      bump,
    }),
    [
      storage,
      auth,
      session,
      refreshSession,
      login,
      logout,
      config,
      theme,
      revision,
      bump,
    ],
  );

  return (
    <NewsBlogContext.Provider value={value}>
      <div
        className={[
          "news-blog",
          theme === "dark" ? "dark-mode" : "light-mode",
          "bg-primary",
          "antialiased",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {children}
      </div>
    </NewsBlogContext.Provider>
  );
}

export function useNewsBlog(): NewsBlogContextValue {
  const ctx = useContext(NewsBlogContext);
  if (!ctx) {
    throw new Error("useNewsBlog must be used within NewsBlogProvider");
  }
  return ctx;
}
