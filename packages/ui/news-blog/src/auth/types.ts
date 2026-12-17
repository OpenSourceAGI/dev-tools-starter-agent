export interface AuthSession {
  authenticated: boolean;
  displayName?: string;
}

/**
 * Pluggable auth. Use PasswordAuthAdapter for demos, or implement
 * your own OAuth / session bridge.
 */
export interface AuthAdapter {
  getSession(): Promise<AuthSession>;
  login(credentials: { password: string; username?: string }): Promise<AuthSession>;
  logout(): Promise<void>;
}
