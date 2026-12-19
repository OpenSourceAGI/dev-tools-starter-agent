"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
  Check,
  Cloud,
  Github,
  Menu,
  Search,
  Server,
  Shield,
  Terminal,
  X,
} from "lucide-react"
import "./home.css"

const REPO = "https://github.com/OpenSourceAGI/dev-tools-starter-agent"
const CCCP_SRC = `${REPO}/tree/master/apps/Cloud-Computer-Control-Panel`
const DOCS = "https://1computer.online/docs/apps/Cloud-Computer-Control-Panel"
const VSCODE_DOCS = "https://1computer.online/docs/apps/cccp-vscode-ext"
const ISSUES = `${REPO}/issues`
const DISCUSSIONS = `${REPO}/discussions`

const SETUP_TRANSCRIPT = `$ git clone ${REPO}.git
$ cd dev-tools-starter-agent
$ bun install
$ cd apps/Cloud-Computer-Control-Panel
$ cp .env.example .env
$ openssl rand -base64 32
$ bun run db:push
$ bun run dev

Cloud Computer Control Panel at http://localhost:3000`

const API_TRANSCRIPT = `# Routes from the CCCP Scalar reference at /api
GET    /api/credentials
POST   /api/credentials
DELETE /api/credentials
GET    /api/instances
GET    /api/instances/all-regions
POST   /api/servers/create
POST   /api/instances/install-software
GET    /api/docker-search
GET    /api/github-search
GET    /api/check-credentials

# Instance, manager, and create routes require a signed-in session.`

const SEARCH_ITEMS = [
  { label: "Platform", href: "#platform", hint: "Credentials, EC2, regions" },
  { label: "Setup", href: "#setup", hint: "Clone, schema, bun run dev" },
  { label: "Features", href: "#features", hint: "Dokploy, Docker, GitHub, API" },
  { label: "Sign in", href: "/login", hint: "Open the CCCP dashboard" },
  { label: "API reference", href: "/api", hint: "Scalar docs" },
  { label: "Project docs", href: DOCS, hint: "Cloud Computer Control Panel" },
  { label: "Source on GitHub", href: CCCP_SRC, hint: "apps/Cloud-Computer-Control-Panel" },
]

function CheckItem({ children }: { children: string }) {
  return (
    <li className="home-check">
      <span className="home-check-icon" aria-hidden="true">
        <Check size={12} strokeWidth={2.5} />
      </span>
      {children}
    </li>
  )
}

function HeroVisual() {
  return (
    <div className="home-hero-visual" aria-hidden="true">
      <div className="home-slab home-slab-top">
        <Cloud size={28} />
        <span>CCCP</span>
      </div>
      <div className="home-slab home-slab-base">
        <div className="home-mini-row">
          <span className="home-dot home-dot-run" />
          dokploy-server · us-east-1
        </div>
        <div className="home-mini-row">
          <span className="home-dot home-dot-stop" />
          staging-node · eu-west-1
        </div>
        <div className="home-mini-row">
          <span className="home-dot home-dot-run" />
          keys sealed · AES-256-GCM
        </div>
      </div>
    </div>
  )
}

function InstanceCardVisual() {
  return (
    <div className="home-card-visual">
      <div className="home-card-kicker">Create New</div>
      <div className="home-card-title">dokploy-server</div>
      <div className="home-pills">
        <span>t3.small</span>
        <span>2 vCPU</span>
        <span>2 GB RAM</span>
        <span>40 GB</span>
        <span>us-east-1</span>
      </div>
      <div className="home-card-cost">Estimated monthly · instance + storage</div>
    </div>
  )
}

function CommandGrid({ labels }: { labels: string[] }) {
  return (
    <div className="home-cmd-grid">
      {labels.map((label) => (
        <span key={label} className="home-cmd-pill">
          {label}
        </span>
      ))}
    </div>
  )
}

export function CccpHomepage() {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [tab, setTab] = useState<"setup" | "api">("setup")

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setMenuOpen(false)
        setSearchOpen(true)
      }
      if (event.key === "Escape") {
        setSearchOpen(false)
        setMenuOpen(false)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return SEARCH_ITEMS
    return SEARCH_ITEMS.filter(
      (item) => item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q),
    )
  }, [query])

  const go = (href: string) => {
    setSearchOpen(false)
    setMenuOpen(false)
    setQuery("")
    if (href.startsWith("#")) {
      document.querySelector(href)?.scrollIntoView({ behavior: "smooth" })
      history.replaceState(null, "", href)
      return
    }
    if (href.startsWith("http")) {
      window.open(href, "_blank", "noopener,noreferrer")
      return
    }
    router.push(href)
  }

  return (
    <div className="home">
      <header className="home-header">
        <a className="home-wordmark" href="#top">
          CCCP<span>.</span>
        </a>
        <nav className="home-nav" aria-label="Primary">
          <a href="#platform">Platform</a>
          <a href="#setup">Setup</a>
          <a href="#features">Features</a>
          <a href={DOCS} target="_blank" rel="noopener noreferrer">
            Docs
          </a>
        </nav>
        <div className="home-header-actions">
          <button
            className="home-search-btn"
            type="button"
            aria-label="Search"
            onClick={() => {
              setMenuOpen(false)
              setSearchOpen(true)
            }}
          >
            <Search size={14} />
            <span>Search</span>
            <kbd>Ctrl K</kbd>
          </button>
          <a className="home-icon-link" href={REPO} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
            <Github size={18} />
          </a>
          <a className="home-signin" href="/login">
            Sign in
          </a>
          <button
            className="home-menu-btn"
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {menuOpen ? (
        <div className="home-mobile-nav">
          <a href="#platform" onClick={() => setMenuOpen(false)}>
            Platform
          </a>
          <a href="#setup" onClick={() => setMenuOpen(false)}>
            Setup
          </a>
          <a href="#features" onClick={() => setMenuOpen(false)}>
            Features
          </a>
          <a href={DOCS} target="_blank" rel="noopener noreferrer">
            Docs
          </a>
          <a href="/api">API reference</a>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false)
              setSearchOpen(true)
            }}
          >
            Search
          </button>
          <a href="/login">Sign in</a>
        </div>
      ) : null}

      <section className="home-hero" id="top">
        <div className="home-hero-copy">
          <p className="home-eyebrow">OpenSourceAGI · Cloud Computer Control Panel</p>
          <h1>
            Manage your cloud.
            <br />
            Keep the keys.
          </h1>
          <p className="home-lead">
            Cloud Computer Control Panel is a signed-in dashboard for AWS EC2. Save encrypted
            credentials, create instances with Dokploy, and run self-hosted apps on your own account.
          </p>
          <div className="home-hero-actions">
            <a className="home-btn home-btn-primary" href="/login">
              Get started
            </a>
            <a className="home-btn home-btn-ghost" href={CCCP_SRC} target="_blank" rel="noopener noreferrer">
              View on GitHub
            </a>
          </div>
        </div>
        <div className="home-hero-stage">
          <HeroVisual />
        </div>
      </section>

      <section className="home-setup" id="setup">
        <div className="home-section-head">
          <p className="home-eyebrow">CCCP SETUP</p>
          <h2>Start the panel from the repo</h2>
          <p>
            Cloud Computer Control Panel is a Next.js app in this monorepo. Clone it, set
            BETTER_AUTH_SECRET, apply the schema, and open the dashboard.
          </p>
        </div>
        <div className="home-setup-stage">
          <div className="home-terminal">
            <pre>{tab === "setup" ? SETUP_TRANSCRIPT : API_TRANSCRIPT}</pre>
            <div className="home-terminal-tabs" role="tablist" aria-label="CCCP commands">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "setup"}
                className={tab === "setup" ? "is-active" : ""}
                onClick={() => setTab("setup")}
              >
                setup
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "api"}
                className={tab === "api" ? "is-active" : ""}
                onClick={() => setTab("api")}
              >
                api
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="home-band" id="platform">
        <div className="home-section-head home-section-head-light">
          <p className="home-eyebrow">CCCP PLATFORM</p>
          <h2>Your AWS account, under your control</h2>
          <p>
            Sign in, store IAM keys once, and drive EC2 from the dashboard. Each user works in their
            own account; the secret key never returns to the browser.
          </p>
          <a className="home-band-cta" href="/login">
            Open the dashboard
          </a>
        </div>

        <article className="home-row">
          <div className="home-row-copy">
            <Shield className="home-row-icon" size={18} />
            <h3>Encrypted credentials</h3>
            <p>
              Save an AWS access key ID and secret against your account. CCCP verifies the keys,
              seals the secret with AES-256-GCM, and keeps it on the server.
            </p>
            <ul>
              <CheckItem>Email and password sign-in, with optional Google OAuth and magic links</CheckItem>
              <CheckItem>Secret access key is never sent back to the browser</CheckItem>
              <CheckItem>API routes resolve credentials from the signed-in session</CheckItem>
            </ul>
            <a className="home-row-link" href="/login">
              Sign in to save keys ↗
            </a>
          </div>
          <div className="home-row-visual">
            <div className="home-card-visual">
              <div className="home-card-kicker">Credentials</div>
              <div className="home-card-title">AKIA••••••••••••3F2A</div>
              <div className="home-pills">
                <span>AES-256-GCM</span>
                <span>per user</span>
                <span>libSQL</span>
              </div>
              <div className="home-card-cost">Browser receives a masked access key id only</div>
            </div>
          </div>
        </article>

        <article className="home-row home-row-flip">
          <div className="home-row-visual home-row-visual-stage">
            <CommandGrid
              labels={[
                "create",
                "start",
                "stop",
                "terminate",
                "snapshot",
                "install software",
                "refresh status",
                "open Dokploy",
              ]}
            />
          </div>
          <div className="home-row-copy">
            <Server className="home-row-icon" size={18} />
            <h3>EC2 instance managers</h3>
            <p>
              Create instances from the dashboard, then start, stop, terminate, and snapshot them.
              Status refreshes while a machine is running.
            </p>
            <ul>
              <CheckItem>Pick type, storage, SSH key, and region before launch</CheckItem>
              <CheckItem>See a monthly cost estimate for instance and disk</CheckItem>
              <CheckItem>Open the Dokploy UI on port 3000 after install</CheckItem>
            </ul>
            <a className="home-row-link" href={DOCS} target="_blank" rel="noopener noreferrer">
              Read instance docs ↗
            </a>
          </div>
        </article>

        <article className="home-row">
          <div className="home-row-copy">
            <Cloud className="home-row-icon" size={18} />
            <h3>Regions and live inventory</h3>
            <p>
              Launch in the AWS region you choose, then scan every region for instances already in
              the account.
            </p>
            <ul>
              <CheckItem>Default region is us-east-1, with a full region picker</CheckItem>
              <CheckItem>GET /api/instances/all-regions lists machines across regions</CheckItem>
              <CheckItem>Dokploy security group opens SSH, HTTP, HTTPS, and port 3000</CheckItem>
            </ul>
            <a className="home-row-link" href="/api">
              Browse the API ↗
            </a>
          </div>
          <div className="home-row-visual">
            <InstanceCardVisual />
          </div>
        </article>
      </section>

      <section className="home-features" id="features">
        <div className="home-section-head">
          <p className="home-eyebrow">CCCP FEATURES</p>
          <h2>From a blank instance to a container stack</h2>
          <p>
            Install Dokploy, search Docker Hub or GitHub, and open the same dashboard in VS Code.
          </p>
        </div>

        <article className="home-row home-row-dark">
          <div className="home-row-copy">
            <Terminal className="home-row-icon" size={18} />
            <h3>Automated Dokploy</h3>
            <p>
              New instances can install Docker, Docker Swarm, and Dokploy so you can deploy
              container apps on hardware you control.
            </p>
            <ul>
              <CheckItem>Docker and Dokploy install during create, or later from Managers</CheckItem>
              <CheckItem>Custom shell scripts run over SSH for extra setup</CheckItem>
              <CheckItem>Development tools: git, docker, nodejs, python3, nginx</CheckItem>
            </ul>
            <a className="home-row-link" href={DOCS} target="_blank" rel="noopener noreferrer">
              See software setup ↗
            </a>
          </div>
          <div className="home-row-visual">
            <CommandGrid labels={["git", "docker", "nodejs", "python3", "nginx", "Dokploy"]} />
          </div>
        </article>

        <article className="home-row home-row-dark home-row-flip">
          <div className="home-row-visual home-row-visual-stage">
            <div className="home-code">
              <div className="home-code-tabs">
                <span className="is-active">docker-search</span>
                <span>github-search</span>
              </div>
              <pre>{`GET /api/docker-search?query=nginx
GET /api/github-search?q=dokploy

# Add images and repos while creating the instance.
# CCCP installs them with the rest of the stack.`}</pre>
            </div>
          </div>
          <div className="home-row-copy">
            <Search className="home-row-icon" size={18} />
            <h3>Docker Hub and GitHub</h3>
            <p>
              Search Docker Hub images and GitHub repositories from the create form, then attach
              them to the instance you are about to launch.
            </p>
            <ul>
              <CheckItem>Official images such as nginx, postgres, and redis</CheckItem>
              <CheckItem>GitHub repo search for stacks you want on the box</CheckItem>
              <CheckItem>Optional custom script or Compose file on the same form</CheckItem>
            </ul>
            <a className="home-row-link" href="/login">
              Try it after sign-in ↗
            </a>
          </div>
        </article>

        <article className="home-row home-row-dark">
          <div className="home-row-copy">
            <Github className="home-row-icon" size={18} />
            <h3>API, docs, and VS Code</h3>
            <p>
              The same CCCP components power the web dashboard and the editor sidebar. Scalar
              documents the HTTP API at /api.
            </p>
            <ul>
              <CheckItem>Built-in API reference for credentials, instances, and search</CheckItem>
              <CheckItem>CCCP for VS Code reuses these React components in a webview</CheckItem>
              <CheckItem>Self-host with Bun, Next.js, Better Auth, and libSQL</CheckItem>
            </ul>
            <a className="home-row-link" href={VSCODE_DOCS} target="_blank" rel="noopener noreferrer">
              CCCP for VS Code ↗
            </a>
          </div>
          <div className="home-row-visual">
            <div className="home-card-visual home-card-visual-dark">
              <div className="home-card-kicker">Surfaces</div>
              <div className="home-card-title">One panel, two hosts</div>
              <div className="home-pills">
                <span>/dashboard</span>
                <span>/api</span>
                <span>VS Code sidebar</span>
              </div>
              <div className="home-card-cost">Sign in against the CCCP server you run</div>
            </div>
          </div>
        </article>
      </section>

      <section className="home-cta">
        <h2>Manage your cloud. Keep the keys.</h2>
        <p>Sign in, save IAM keys once, and launch your first instance.</p>
        <a className="home-btn home-btn-solid" href="/login">
          Get started
        </a>
      </section>

      <footer className="home-footer">
        <div className="home-footer-cols">
          <div>
            <p>Docs</p>
            <a href={DOCS} target="_blank" rel="noopener noreferrer">
              Getting started
            </a>
            <a href="/api">API reference</a>
            <a href={VSCODE_DOCS} target="_blank" rel="noopener noreferrer">
              VS Code
            </a>
          </div>
          <div>
            <p>Product</p>
            <a href="#platform">Platform</a>
            <a href="#setup">Setup</a>
            <a href="#features">Features</a>
            <a href="/login">Sign in</a>
          </div>
          <div>
            <p>Open source</p>
            <a href={CCCP_SRC} target="_blank" rel="noopener noreferrer">
              Source
            </a>
            <a href={ISSUES} target="_blank" rel="noopener noreferrer">
              Issues
            </a>
            <a href={DISCUSSIONS} target="_blank" rel="noopener noreferrer">
              Discussions
            </a>
          </div>
          <div className="home-footer-social">
            <p>Social</p>
            <a href={REPO} target="_blank" rel="noopener noreferrer">
              <Github size={16} /> GitHub
            </a>
          </div>
        </div>
        <div className="home-copy">© 2026 OpenSourceAGI. Cloud Computer Control Panel.</div>
      </footer>

      {searchOpen ? (
        <div className="home-search-overlay" role="dialog" aria-modal="true" aria-label="Search CCCP">
          <button className="home-search-backdrop" type="button" aria-label="Close search" onClick={() => setSearchOpen(false)} />
          <div className="home-search-panel">
            <div className="home-search-field">
              <Search size={16} />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search Cloud Computer Control Panel"
              />
            </div>
            <ul>
              {results.map((item) => (
                <li key={item.label}>
                  <button type="button" onClick={() => go(item.href)}>
                    <span>{item.label}</span>
                    <small>{item.hint}</small>
                  </button>
                </li>
              ))}
              {results.length === 0 ? <li className="home-search-empty">No matches</li> : null}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  )
}
