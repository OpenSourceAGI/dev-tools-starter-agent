<!-- template-git-repo:badges:start -->
<p align="center">
    <a href="https://1computer.online/docs/packages/create-starter-app"><img src="https://img.shields.io/badge/Docs-blue?logo=ReadTheDocs&logoColor=white" alt="Documentation" /></a>
    <br />
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/stargazers"><img src="https://img.shields.io/github/stars/OpenSourceAGI/dev-tools-starter-agent" alt="GitHub Stars" /></a>
    <a href="https://www.npmjs.com/package/create-starter-app"><img src="https://img.shields.io/npm/dm/create-starter-app.svg" alt="NPM Monthly Downloads" /></a>
    <a href="https://www.npmjs.com/package/create-starter-app"><img src="https://img.shields.io/npm/v/create-starter-app.svg" alt="npm version" /></a>
    <a href="https://www.npmjs.com/package/create-starter-app"><img src="https://img.shields.io/npm/dt/create-starter-app.svg" alt="NPM Total Downloads" /></a>
    <a href="https://www.npmjs.com/package/create-starter-app"><img src="https://img.shields.io/npm/types/create-starter-app" alt="TypeScript types" /></a>
    <a href="https://packagephobia.com/result?p=create-starter-app"><img src="https://packagephobia.com/badge?p=create-starter-app" alt="Install size" /></a>
    <a href="https://app.codecov.io/gh/OpenSourceAGI/dev-tools-starter-agent/flags"><img src="https://img.shields.io/codecov/c/github/OpenSourceAGI/dev-tools-starter-agent?flag=create-starter-app&label=create-starter-app%20coverage&logo=codecov&logoColor=white" alt="Coverage" /></a>
    <br />
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/issues"><img src="https://img.shields.io/github/issues/OpenSourceAGI/dev-tools-starter-agent?logo=github" alt="GitHub Issues" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/pulls"><img src="https://img.shields.io/github/issues-pr/OpenSourceAGI/dev-tools-starter-agent?logo=github&label=PRs" alt="Open Pull Requests" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/pulls?q=is%3Apr+is%3Aclosed"><img src="https://img.shields.io/github/issues-pr-closed/OpenSourceAGI/dev-tools-starter-agent?logo=github&label=PRs%20merged&color=8957e5" alt="Merged Pull Requests" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/discussions"><img src="https://img.shields.io/github/discussions/OpenSourceAGI/dev-tools-starter-agent" alt="GitHub Discussions" /></a>
    <a href="https://github.com/OpenSourceAGI/dev-tools-starter-agent/commits/master/"><img src="https://img.shields.io/github/last-commit/OpenSourceAGI/dev-tools-starter-agent.svg" alt="GitHub last commit" /></a>
    <br />
    <a href="https://stackblitz.com/github/OpenSourceAGI/dev-tools-starter-agent/tree/master/packages/ci/create-starter-app"><img height="20px" src="https://developer.stackblitz.com/img/open_in_stackblitz.svg" alt="Open in StackBlitz" /></a>
    <img src="https://img.shields.io/badge/Bun-14151A?logo=bun&logoColor=white" alt="Bun" /> <img src="https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white" alt="Vitest" />
</p>
<!-- template-git-repo:badges:end -->

<!-- skills:install:start -->
**🤖 Agent skill** — `npx skills@latest add https://github.com/OpenSourceAGI/dev-tools-starter-agent --skill create-starter-app` ([what it covers](../../../skills/create-starter-app/SKILL.md))
<!-- skills:install:end -->

### ⚒️ Starter DOCS: Drizzle OAuth Cloudflare Shadcn

```bash
bun create starter-app
```

**Docs-Driven Development**: Generate easy-to-understand docs from your JS functions and APIs, to maximize reusable value and make the options clear to everyone.

**Functionally Brilliant, Elegantly Simple Toolkit:** StarterDOCS is to Starter Apps what Next.js is to React: full stack with smart defaults for common needs. It is easy to switch in alternatives: Such as running on AWS, Vercel or Cloudflare, or using React Next.js vs Svelte.

📚 [Drizzle ORM](https://orm.drizzle.team/kit-docs/quick) - lightweight ORM compatible with Cloudflare D1 and drizzle-kit to manage schema migrations

👤 [Better Auth](https://www.better-auth.com/docs/introduction)- Google oAuth sign-in and/or email signup via Resend mailer api, Stripe built-in, API docs, One Tap, with 4 email templates: reset password, change email, verify email, welcome. Settings and admin panel for users.

☁️ [Cloudflare](https://developers.cloudflare.com/pages/framework-guides) - serverless autoscaling API and D1 database, great hosting platform with free tier

🖼️ [shadcn-svelte](https://github.com/huntabyte/shadcn-svelte) - popular UI components, with [lucide](https://github.com/lucide-icons/lucide) icons

# Starter Templates

#### 1. packages/template-svelte-betterauth-drizzle-shadcn

**Full-stack SvelteKit starter (Main Template)**

- **Name**: create-starter-app
- **Version**: 0.9.2
- **Description**: Production-ready SvelteKit application with authentication, database, and modern UI components
- **Framework**: SvelteKit 2 with Svelte 5
- **Database**: Drizzle ORM with Cloudflare D1
- **Authentication**: Better Auth with Google OAuth
- **UI Components**:
  - Bits UI (headless components)
  - Lucide icons
  - Tailwind CSS with animations
- **Form Handling**: Formsnap + Superforms with Zod validation
- **Email**: Resend integration
- **Payment**: Stripe integration
- **Deployment**: Cloudflare Pages/Workers with Wrangler
- **Testing**: Vitest with UI and coverage
- **Key Features**:
  - Server-side rendering
  - Type-safe API routes
  - Database migrations with drizzle-kit
  - Rate limiting
  - Flash messages
  - Command palette (cmdk-sv)
  - Drag and drop (svelte-dnd-action)
  - 3D graphics support (Three.js)
- **Commands**:
  - `npm dev` - Development with auto-open browser
  - `npm build` - Build application
  - `npm serve` - Deploy to Cloudflare
  - `db:generate` - Generate database migrations
  - `db:push:dev` - Apply migrations locally
  - `db:push:prod` - Apply migrations to production

#### 2. packages/template-nextjs-drizzle-betterauth-shadcn

**Next.js SaaS boilerplate**

- **Name**: template-nextjs-shadcn-drizzle
- **Version**: 0.0.1
- **Description**: Modern Next.js SaaS starter with comprehensive authentication and integrations
- **Framework**: Next.js 15 with App Router and Turbopack
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Better Auth with Better Auth UI components
- **UI Components**: shadcn/ui, Radix UI, Tailwind CSS
- **Payments**: Stripe with @better-auth/stripe
- **File Uploads**: UploadThing
- **Email**: Resend
- **Monorepo**: Turborepo ready
- **Linting**: Biome
- **Key Features**:
  - Server actions
  - Type-safe database queries
  - User management UI
  - Team/organization support
  - Subscription management
  - File upload management
- **Commands**:
  - `npm dev` - Development with Turbopack
  - `npm build` - Build application
  - `npm lint` - Run Biome checks

#### 3. packages/template-nextjs-betterauth-prisma-shadcn

**Next.js starter with Prisma**

- **Name**: better-auth
- **Version**: 0.1.0
- **Description**: Next.js authentication-focused starter with Prisma ORM
- **Framework**: Next.js 15 with Turbopack
- **Database**: Prisma ORM
- **Authentication**: Better Auth (Google OAuth + Credentials)
- **UI Components**: shadcn/ui, Radix UI, Tailwind CSS
- **Form Handling**: React Hook Form with Zod validation
- **Animations**: Motion (Framer Motion fork)
- **Key Features**:
  - User authentication flows
  - Profile management
  - Session handling
  - Protected routes
  - Toast notifications (Sonner)
- **Commands**:
  - `npm dev` - Development server
  - `npm build` - Build application
  - `npm postinstall` - Generate Prisma client

#### 4. packages/template-fumadocs

**Documentation site template**

- **Name**: template-fumadocs-starter
- **Version**: 1.1.0
- **Description**: Complete documentation site starter with search and API docs
- **Framework**: Next.js 16 with Fumadocs
- **Search**: Orama search engine
- **API Docs**:
  - OpenAPI/Swagger documentation with fumadocs-openapi
  - TypeScript API docs with fumadocs-typescript
- **Styling**: Tailwind CSS, shadcn-like components
- **Code Highlighting**: Shiki with highlight.js fallback
- **Key Features**:
  - Full-text search
  - MDX remote support
  - Collapsible sidebar
  - Dark mode
  - Code syntax highlighting
  - API reference pages
- **Commands**:
  - `npm dev` - Development with auto-open
  - `npm build` - Build static site
  - `npm build:api` - Generate API documentation
  - `npm preview` - Preview production build

#### 5. packages/template-docusaurus

**Docusaurus documentation template**

- **Name**: grab-api.js-api-docs
- **Version**: 4.2.0
- **Description**: Docusaurus-based documentation with OpenAPI and TypeDoc integration
- **Framework**: Docusaurus 3 with React 19
- **Search**: Lunr Search
- **API Docs**:
  - OpenAPI documentation plugin
  - TypeDoc for TypeScript APIs
- **Styling**: Tailwind CSS with Docusaurus theme
- **Performance**: Docusaurus Faster for improved build times
- **Key Features**:
  - Classic documentation theme
  - Google Analytics integration
  - Code block themes (Prism)
  - Offline search
  - Multi-language support
- **Commands**:
  - `npm docs` - Serve built docs
  - `npm build:docs` - Build documentation
  - `npm build:docs:openapi` - Generate OpenAPI docs

### Utility Packages

#### 6. packages/desktop/about-system

**System information display tool**

- **Name**: about-system
- **Version**: 0.0.19
- **Description**: Cross-platform CLI tool to display system information with emoji decorations
- **Type**: CLI tool and Node.js library
- **Platform Support**: Windows, macOS, Linux, Android
- **Key Features**:
  - CPU, memory, disk usage
  - Network information (IP, location, ISP)
  - OS and kernel details
  - Shell and installed tools detection
  - Port scanning for running services
  - Customizable output with emojis
  - Caching for performance
  - Shell greeting integration
- **Exports**:
  - CLI: `about-system`
  - API: Import system info functions
  - Types: TypeScript definitions
- **Commands**:
  - `about-system` - Display system info
  - `about-system --install` - Install as shell greeting
  - `about-system --refresh` - Clear cache
  - `about-system --settings-show` - Show settings
  - `about-system --settings-reset` - Reset settings

#### 7. packages/data/create-cloud-db

**Turso database setup CLI**

- **Name**: create-cloud-db
- **Version**: 1.0.5
- **Description**: CLI tool to create a Turso database and automatically write connection variables to .env file
- **Type**: CLI utility
- **Key Features**:
  - Interactive Turso database creation
  - Automatic .env file generation
  - TURSO_DATABASE_URL configuration
  - TURSO_AUTH_TOKEN setup
- **Usage**: `npx create-cloud-db`
- **Use Case**: Quick setup for SQLite-compatible edge databases

#### 8. packages/data/manage-storage

**Multi-cloud storage manager**

- **Name**: manage-storage
- **Version**: 0.0.5
- **Description**: Unified storage manager supporting AWS S3, Backblaze B2, and Cloudflare R2 with automatic provider detection
- **Type**: Node.js library
- **Supported Providers**:
  - AWS S3
  - Cloudflare R2
  - Backblaze B2
- **Key Features**:
  - Automatic provider detection from credentials
  - Unified API across providers
  - Environment variable configuration
  - TypeScript support
- **Dependencies**: AWS SDK S3 Client, dotenv
- **Usage**: Import and configure with provider credentials

#### 9. packages/testing/open-when-ready

**Smart dev server launcher**

- **Name**: open-ready
- **Version**: 0.1.3
- **Description**: Smart development server launcher that monitors for errors, performs AI-powered error search, and auto-opens browser on success
- **Type**: CLI wrapper tool
- **Key Features**:
  - Wraps any CLI command (npm, bun, vite, etc.)
  - Monitors process output for errors
  - Opens browser when server is ready
  - Port detection from output
  - Works with Next.js, Vite, and other dev servers
- **Usage**:
  - `npx open-ready npm run dev`
  - `open-ready bun dev`
- **Dependencies**: wait-on (server readiness), opener (browser), minimist (CLI args)

#### 10. packages/shell/server-shell-setup

**Server shell configuration scripts**

- **Description**: Bash scripts to setup and configure shell environment with modern development tools
- **Platform Support**: Arch, Ubuntu/Debian, Android Termux, macOS, Fedora, Alpine
- **Installed Tools**:
  - **Shells**: fish (with custom config), nu (Nushell)
  - **Editors**: nvim (Neovim with LazyVim), helix
  - **Runtime**: Node.js via Volta, Bun
  - **Prompt**: Starship prompt
  - **Version Control**: git0 (enhanced git)
  - **System**: systeminfo, pacstall installer
  - **Containers**: Docker
  - **Utilities**: Service manager, killport, search aliases
- **Installation**:
  - Interactive: `wget -qO- tinyurl.com/shellsetup | bash`
  - Automated: `wget -qO- tinyurl.com/shellsetup | bash -s -- all`
  - Specific tools: `wget -qO- tinyurl.com/shellsetup | bash -s -- starship,docker,node`
- **Features**:
  - System info display on shell startup
  - Custom Fish shell aliases
  - Optimized shell configurations
  - Cross-platform compatibility

#### 11. packages/docs (Fumadocs configuration)

**Shared documentation package for grab-url**

- **Name**: grab-url-docs
- **Version**: 1.1.0
- **Description**: Shared Fumadocs configuration and content for grab-url project documentation
- **Note**: This appears to be specific to the grab-url project and contains the Fumadocs setup that's referenced by the main docs app

## Technology Stack Summary

### Frontend Frameworks

- **Next.js 15/16**: Modern React framework with App Router
- **SvelteKit 2**: Full-stack Svelte framework with Svelte 5
- **React 19**: Latest React with concurrent features
- **Fumadocs**: Documentation framework built on Next.js
- **Docusaurus 3**: Static site generator for docs

### UI & Styling

- **Tailwind CSS 4**: Utility-first CSS framework
- **shadcn/ui**: High-quality React components
- **Bits UI**: Headless Svelte components
- **Radix UI**: Unstyled, accessible component primitives
- **Lucide Icons**: Beautiful consistent icon set

### Database & ORM

- **Drizzle ORM**: TypeScript ORM for SQL databases
- **Prisma**: Next-generation ORM
- **Cloudflare D1**: Edge SQLite database
- **PostgreSQL**: Relational database

### Authentication

- **Better Auth**: Modern authentication library
- **OAuth Providers**: Google, GitHub, etc.
- **Session Management**: Secure token handling

### Developer Tools

- **TypeScript 5**: Type safety
- **Biome**: Fast formatter and linter
- **Vitest**: Fast unit testing
- **Turbopack**: Next-gen bundler
- **Wrangler**: Cloudflare development CLI
- **pnpm/bun**: Fast package managers

### Cloud & Deployment

- **Cloudflare**: Pages, Workers, D1, R2
- **AWS**: EC2, S3
- **Vercel**: Deployment platform
- **Docker**: Containerization

### Additional Integrations

- **Stripe**: Payment processing
- **Resend**: Transactional email
- **UploadThing**: File uploads
- **Starship**: Cross-shell prompt
- **Fish/Nu Shell**: Modern shells

## Project Structure

```
Starter-DOCS/
├── apps/
│   ├── docs/                           # Main documentation site (Fumadocs)
│   └── Cloud-Computer-Control-Panel/   # AWS infrastructure manager
├── packages/
│   ├── template-svelte-betterauth-drizzle-shadcn/    # Main SvelteKit template
│   ├── template-nextjs-drizzle-betterauth-shadcn/   # Next.js + Drizzle template
│   ├── template-nextjs-betterauth-prisma-shadcn/    # Next.js + Prisma template
│   ├── template-fumadocs/              # Fumadocs starter template
│   ├── template-docusaurus/            # Docusaurus starter template
│   ├── about-system/              # System info CLI tool
│   ├── create-cloud-db/                # Turso DB setup CLI
│   ├── manage-storage/                 # Multi-cloud storage library
│   ├── open-when-ready/                # Smart dev server launcher
│   ├── server-shell-setup/             # Shell configuration scripts
│   └── docs/                           # Shared docs configuration
└── README.md
```

## Getting Started

### Using Starter Templates

**Create new app with SvelteKit template:**

```bash
bun create starter-app
```

**Use specific template:**

```bash
git clone https://github.com/vtempest/Starter-DOCS
cd Starter-DOCS/packages/template-[name]
bun install
bun dev
```

### Installing Utility Packages

**System info display:**

```bash
npm install -g about-system
about-system
```

**Create Turso database:**

```bash
npx create-cloud-db
```

**Smart dev server launcher:**

```bash
npx open-ready npm run dev
```

**Setup shell environment:**

```bash
wget -qO- tinyurl.com/shellsetup | bash
```

## Documentation

- **Main Docs**: [Starter Kit docs](https://github.com/OpenSourceAGI/dev-tools-starter-agent/tree/master/apps/dev-tools-help-docs/content/docs)
- **Demo**: [1computer.online](https://1computer.online)
- **GitHub**: [github.com/vtempest/Starter-DOCS](https://github.com/vtempest/Starter-DOCS)

## Contributing

Contributions are welcome! Please check the individual package READMEs for specific contribution guidelines.

---

[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request)

Please star this repo for updates! 🌟
