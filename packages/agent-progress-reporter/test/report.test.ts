import { describe, expect, it } from "vitest";
import { classify, health, stats, KEY_RE, type Commit, type PullRequest } from "../src/report.js";

function commit(partial: Partial<Commit> & Pick<Commit, "message" | "type">): Commit {
  return {
    sha: "abc1234",
    url: "https://example.com/c",
    author: "alice",
    date: "2026-03-10T12:00:00Z",
    keys: [...new Set(partial.message.match(/\b[A-Z][A-Z0-9]+-\d+\b/g) ?? [])],
    ...partial,
  };
}

describe("classify", () => {
  it("maps feat commits to Story", () => {
    expect(classify("feat: add weekly reporter")).toBe("Story");
    expect(classify("feature(api)!: breaking")).toBe("Story");
  });

  it("maps fix commits to Bug", () => {
    expect(classify("fix: null deref")).toBe("Bug");
    expect(classify("hotfix: prod outage")).toBe("Bug");
    expect(classify("docs: fixes typo in readme")).toBe("Bug");
  });

  it("defaults to Task", () => {
    expect(classify("chore: bump deps")).toBe("Task");
    expect(classify("refactor: extract stats")).toBe("Task");
  });
});

describe("KEY_RE", () => {
  it("extracts ticket keys from messages", () => {
    expect("ABC-123 lands DT-13".match(KEY_RE)).toEqual(["ABC-123", "DT-13"]);
    expect("no tickets here".match(KEY_RE)).toBeNull();
  });
});

describe("stats", () => {
  it("aggregates commits and PRs", () => {
    const commits = [
      commit({ message: "feat: ABC-1 ship", type: "Story", author: "a" }),
      commit({ message: "fix: ABC-1 bug", type: "Bug", author: "b" }),
      commit({ message: "chore: tidy", type: "Task", author: "a" }),
    ];
    const prs: PullRequest[] = [
      {
        number: 1,
        title: "Ship",
        url: "https://example.com/1",
        author: "a",
        mergedAt: "2026-03-11T00:00:00Z",
        labels: [],
      },
    ];
    expect(stats(commits, prs)).toEqual({
      commits: 3,
      prs: 1,
      contributors: 2,
      tickets: 1,
      stories: 1,
      bugs: 1,
      tasks: 1,
    });
  });
});

describe("health", () => {
  it("is offTrack with no commits", () => {
    expect(health(stats([], []))).toBe("offTrack");
  });

  it("is atRisk when bugs dominate", () => {
    const commits = [
      commit({ message: "fix: one", type: "Bug" }),
      commit({ message: "fix: two", type: "Bug" }),
      commit({ message: "chore: three", type: "Task" }),
    ];
    expect(health(stats(commits, []))).toBe("atRisk");
  });

  it("is onTrack otherwise", () => {
    const commits = [
      commit({ message: "feat: one", type: "Story" }),
      commit({ message: "fix: two", type: "Bug" }),
    ];
    expect(health(stats(commits, []))).toBe("onTrack");
  });
});
