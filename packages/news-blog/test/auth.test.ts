import { describe, expect, it, beforeEach } from "vitest";
import { PasswordAuthAdapter } from "../src/auth/password";

describe("PasswordAuthAdapter", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("rejects bad passwords and accepts the configured one", async () => {
    const auth = new PasswordAuthAdapter({ password: "secret" });
    await expect(auth.login({ password: "nope" })).rejects.toThrow(
      /Invalid password/,
    );
    const session = await auth.login({ password: "secret", username: "Ada" });
    expect(session.authenticated).toBe(true);
    expect(session.displayName).toBe("Ada");
    expect((await auth.getSession()).authenticated).toBe(true);
    await auth.logout();
    expect((await auth.getSession()).authenticated).toBe(false);
  });
});
