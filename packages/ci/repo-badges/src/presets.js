import { norm } from "./util.js";

/** Default style for link / stack chips that should look like for-the-badge. */
export const BADGE = { style: "for-the-badge", h: "20px" };

/**
 * Built-in presets: name → label, color, logo (+ optional href/alt/style).
 * Keys are already normalized (lowercase, no punctuation).
 * Unknown names still resolve via logo-slug guessing in `resolve()`.
 */
export const BUILTIN_PRESETS = {
  // links / generic
  reddit: { label: "Reddit", color: "FF4500", logo: "reddit", ...BADGE },
  youtube: { label: "YouTube", color: "red", logo: "youtube", ...BADGE },
  app: { label: "App", color: "blueviolet", logo: "googlechrome", ...BADGE },
  website: { label: "Website", color: "blueviolet", logo: "googlechrome", ...BADGE },
  docs: { label: "Docs", color: "blue", logo: "readthedocs" },
  devdocs: { label: "Dev Docs", color: "1F2937", logo: "readthedocs", logoColor: "red" },
  api: { label: "API", color: "blue", logo: "fastapi" },
  github: { label: "GitHub", color: "181717", logo: "github" },
  twitter: { label: "X", color: "000000", logo: "x", ...BADGE },
  x: { label: "X", color: "000000", logo: "x", ...BADGE },
  bluesky: { label: "Bluesky", color: "0285FF", logo: "bluesky" },
  linkedin: { label: "LinkedIn", color: "0A66C2", logo: "linkedin", ...BADGE },
  mastodon: { label: "Mastodon", color: "6364FF", logo: "mastodon", ...BADGE },
  grab: { label: "👏 grab-url", color: "beige", href: "https://grab.js.org", alt: "grab.js.org" },

  // AI / models
  claude: { label: "Claude", color: "D97757", logo: "claude" },
  anthropic: { label: "Anthropic", color: "D97757", logo: "anthropic" },
  openai: { label: "OpenAI", color: "412991", logo: "openai" },
  chatgpt: { label: "ChatGPT", color: "412991", logo: "openai" },
  gemini: { label: "Gemini", color: "8E75B2", logo: "googlegemini" },
  huggingface: { label: "Hugging Face", color: "FFD21E", logo: "huggingface", logoColor: "black" },
  ollama: { label: "Ollama", color: "000000", logo: "ollama" },
  langchain: { label: "LangChain", color: "1C3C3C", logo: "langchain" },
  cursor: { label: "Cursor", color: "000000", logo: "cursor" },

  // frameworks / languages
  nextjs: { label: "Next.js", color: "black", logo: "nextdotjs" },
  react: { label: "React", color: "61DAFB", logo: "react", logoColor: "black" },
  reactnative: { label: "React Native", color: "61DAFB", logo: "react", logoColor: "black" },
  vue: { label: "Vue.js", color: "4FC08D", logo: "vuedotjs" },
  nuxt: { label: "Nuxt", color: "00DC82", logo: "nuxtdotjs" },
  svelte: { label: "Svelte", color: "FF3E00", logo: "svelte" },
  sveltekit: { label: "SvelteKit", color: "FF3E00", logo: "svelte" },
  angular: { label: "Angular", color: "DD0031", logo: "angular" },
  solid: { label: "Solid", color: "2C4F7C", logo: "solid" },
  astro: { label: "Astro", color: "BC52EE", logo: "astro" },
  remix: { label: "Remix", color: "000000", logo: "remix" },
  typescript: { label: "TypeScript", color: "3178C6", logo: "typescript" },
  javascript: { label: "JavaScript", color: "F7DF1E", logo: "javascript", logoColor: "black" },
  python: { label: "Python", color: "3776AB", logo: "python" },
  nodejs: { label: "Node.js", color: "339933", logo: "nodedotjs" },
  bun: { label: "Bun", color: "000000", logo: "bun" },
  deno: { label: "Deno", color: "000000", logo: "deno" },
  rust: { label: "Rust", color: "000000", logo: "rust" },
  go: { label: "Go", color: "00ADD8", logo: "go" },
  java: { label: "Java", color: "ED8B00", logo: "openjdk" },
  kotlin: { label: "Kotlin", color: "7F52FF", logo: "kotlin" },
  swift: { label: "Swift", color: "F05138", logo: "swift" },
  csharp: { label: "C#", color: "512BD4", logo: "csharp" },
  php: { label: "PHP", color: "777BB4", logo: "php" },
  ruby: { label: "Ruby", color: "CC342D", logo: "ruby" },
  elixir: { label: "Elixir", color: "4B275F", logo: "elixir" },
  zig: { label: "Zig", color: "F7A41D", logo: "zig" },
  flutter: { label: "Flutter", color: "02569B", logo: "flutter" },
  electron: { label: "Electron", color: "47848F", logo: "electron" },
  tauri: { label: "Tauri", color: "24C8DB", logo: "tauri" },

  // tooling / runtime
  docker: { label: "Docker", color: "2496ED", logo: "docker" },
  npm: { label: "npm", color: "CB3837", logo: "npm" },
  pnpm: { label: "pnpm", color: "F69220", logo: "pnpm" },
  yarn: { label: "Yarn", color: "2C8EBB", logo: "yarn" },
  vite: { label: "Vite", color: "646CFF", logo: "vite" },
  webpack: { label: "webpack", color: "8DD6F9", logo: "webpack", logoColor: "black" },
  esbuild: { label: "esbuild", color: "FFCF00", logo: "esbuild", logoColor: "black" },
  turbo: { label: "Turborepo", color: "EF4444", logo: "turborepo" },
  vitest: { label: "Vitest", color: "6E9F18", logo: "vitest" },
  jest: { label: "Jest", color: "C21325", logo: "jest" },
  playwright: { label: "Playwright", color: "2EAD33", logo: "playwright" },
  cypress: { label: "Cypress", color: "69D3A7", logo: "cypress" },
  eslint: { label: "ESLint", color: "4B32C3", logo: "eslint" },
  prettier: { label: "Prettier", color: "F7B93E", logo: "prettier", logoColor: "black" },
  biome: { label: "Biome", color: "60A5FA", logo: "biome" },
  storybook: { label: "Storybook", color: "FF4785", logo: "storybook" },

  // data / backend
  postgres: { label: "PostgreSQL", color: "4169E1", logo: "postgresql" },
  postgresql: { label: "PostgreSQL", color: "4169E1", logo: "postgresql" },
  mysql: { label: "MySQL", color: "4479A1", logo: "mysql" },
  mongodb: { label: "MongoDB", color: "47A248", logo: "mongodb" },
  redis: { label: "Redis", color: "DC382D", logo: "redis" },
  sqlite: { label: "SQLite", color: "003B57", logo: "sqlite" },
  prisma: { label: "Prisma", color: "2D3748", logo: "prisma" },
  drizzle: { label: "Drizzle", color: "C5F74F", logo: "drizzle", logoColor: "black" },
  graphql: { label: "GraphQL", color: "E10098", logo: "graphql" },
  trpc: { label: "tRPC", color: "2596BE", logo: "trpc" },
  express: { label: "Express", color: "000000", logo: "express" },
  fastify: { label: "Fastify", color: "000000", logo: "fastify" },
  hono: { label: "Hono", color: "E36002", logo: "hono" },
  supabase: { label: "Supabase", color: "3FCF8E", logo: "supabase" },
  firebase: { label: "Firebase", color: "FFCA28", logo: "firebase", logoColor: "black" },
  stripe: { label: "Stripe", color: "635BFF", logo: "stripe" },

  // auth / UI
  betterauth: { label: "Better Auth", color: "000000", logo: "betterauth" },
  clerk: { label: "Clerk", color: "6C47FF", logo: "clerk" },
  auth0: { label: "Auth0", color: "EB5424", logo: "auth0" },
  tailwind: { label: "Tailwind CSS", color: "06B6D4", logo: "tailwindcss" },
  shadcn: { label: "shadcn/ui", color: "000000", logo: "shadcnui" },
  radix: { label: "Radix UI", color: "161618", logo: "radixui" },
  mui: { label: "MUI", color: "007FFF", logo: "mui" },
  chakra: { label: "Chakra UI", color: "319795", logo: "chakraui" },
  redux: { label: "Redux", color: "764ABC", logo: "redux" },
  zustand: { label: "Zustand", color: "443E38", logo: "zustand" },
  figma: { label: "Figma", color: "F24E1E", logo: "figma" },

  // cloud / deploy
  vercel: { label: "Vercel", color: "000000", logo: "vercel" },
  cloudflare: { label: "Cloudflare", color: "F38020", logo: "cloudflareworkers" },
  cloudflareworkers: { label: "Cloudflare Workers", color: "F38020", logo: "cloudflareworkers" },
  netlify: { label: "Netlify", color: "00C7B7", logo: "netlify" },
  aws: { label: "AWS", color: "232F3E", logo: "amazonwebservices", logoColor: "white" },
  gcp: { label: "Google Cloud", color: "4285F4", logo: "googlecloud" },
  azure: { label: "Azure", color: "0078D4", logo: "microsoftazure" },
  railway: { label: "Railway", color: "0B0D0E", logo: "railway" },
  render: { label: "Render", color: "46E3B7", logo: "render" },
  flyio: { label: "Fly.io", color: "24175B", logo: "flydotio" },
};

/**
 * Merge user `presets` from config on top of built-ins.
 * @param {Record<string, object>} [custom]
 */
export function getPresets(custom = {}) {
  return {
    ...BUILTIN_PRESETS,
    ...Object.fromEntries(Object.entries(custom).map(([k, v]) => [norm(k), v])),
  };
}

/** Sorted list of built-in preset names (for catalog / CLI). */
export function listPresetNames() {
  return Object.keys(BUILTIN_PRESETS).sort();
}
