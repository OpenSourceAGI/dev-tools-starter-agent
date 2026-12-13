// Fast checks that never change the machine: syntax, argument parsing, and the
// root/user password logic, all in --dry-run against a fixture shadow file.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir, userInfo } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { run, SCRIPT } from './helpers.js'

const SECRET = 'fixture-Pa55word'
const ROOT_UNSET = 'root:*:19000:0:99999:7:::\n'
const ROOT_LOCKED_EMPTY = 'root:!:19000:0:99999:7:::\n'
const ROOT_SET = 'root:$6$salt$hash:19000:0:99999:7:::\n'

let home

function installer(args, { shadow, env = {} } = {}) {
  const shadowFile = path.join(home, 'shadow')
  if (shadow !== undefined) writeFileSync(shadowFile, shadow)
  return run('bash', [SCRIPT, ...args], {
    // No terminal and an isolated HOME: this is the unattended path.
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      PATH: process.env.PATH,
      HOME: home,
      USER: userInfo().username,
      ...(shadow !== undefined ? { DEV_SETUP_SHADOW_FILE: shadowFile } : {}),
      ...env,
    },
  })
}

beforeEach(() => {
  home = mkdtempSync(path.join(tmpdir(), 'shell-setup-'))
})

afterEach(() => {
  rmSync(home, { recursive: true, force: true })
})

describe('install-shell.sh', () => {
  it('parses as bash', () => {
    expect(run('bash', ['-n', SCRIPT]).status).toBe(0)
  })

  it('documents the password options', () => {
    const { status, stdout } = installer(['--help'])
    expect(status).toBe(0)
    for (const flag of ['--root-password', '--user-password', '--password', 'SETUP_PASSWORD']) {
      expect(stdout).toContain(flag)
    }
  })

  it.each(['--root-password', '--user-password', '--password'])('%s requires a value', (flag) => {
    const { status, stderr } = installer([flag])
    expect(status).toBe(1)
    expect(stderr).toContain(`${flag} needs a value`)
  })

  it('rejects unknown components', () => {
    const { status, stderr } = installer(['--components', 'nope', '--dry-run'])
    expect(status).toBe(1)
    expect(stderr).toContain('Unknown component: nope')
  })

  it('keeps --components / --yes dry-run working without a TTY', () => {
    const { status, output } = installer(['--components', 'fish,starship', '--dry-run', '--yes'], {
      shadow: ROOT_SET,
    })
    expect(status).toBe(0)
    expect(output).toContain('Selected components: fish starship')
    expect(output).toContain('Fish shell')
    expect(output).toContain('Starship')
    expect(output).not.toContain('Select components to install')
  })
})

describe('arrow-key checklist helpers', () => {
  // Source the installer (BASH_SOURCE guard skips main) and exercise the
  // pure state helpers. Full TTY redraw is covered manually / in e2e hosts.
  function menuScript(body) {
    return run(
      'bash',
      [
        '-c',
        `
          set -euo pipefail
          # Avoid the installer's ERR trap noisy-exiting this harness.
          source ${JSON.stringify(SCRIPT)}
          trap - ERR
          ${body}
        `,
      ],
      { encoding: 'utf8', env: { PATH: process.env.PATH, HOME: home, TERM: 'dumb' } },
    )
  }

  it('defaults match the recommended "all" set', () => {
    const { status, stdout } = menuScript(`
      menu_reset_defaults
      menu_apply_selection
      # Installer sets IFS without space; join explicitly for a stable assertion.
      (IFS=' '; printf '%s\\n' "\${COMPONENTS[*]}")
    `)
    expect(status).toBe(0)
    expect(stdout.trim()).toBe('fish nushell nvim helix yazi node bun pacstall starship systeminfo')
  })

  it('toggles a row off and on', () => {
    const { status, stdout } = menuScript(`
      menu_reset_defaults
      # fish is index 0 and starts ON
      menu_toggle_at 0
      printf 'after-off:%s\\n' "\${MENU_SELECTED[0]}"
      menu_toggle_at 0
      printf 'after-on:%s\\n' "\${MENU_SELECTED[0]}"
      # out-of-range is a no-op
      menu_toggle_at 99
      printf 'ok\\n'
    `)
    expect(status).toBe(0)
    expect(stdout).toContain('after-off:0')
    expect(stdout).toContain('after-on:1')
    expect(stdout).toContain('ok')
  })

  it('can enable an opt-in row like docker', () => {
    const { status, stdout } = menuScript(`
      menu_reset_defaults
      # docker is among the trailing opt-in rows; find and toggle it.
      for i in "\${!MENU_IDS[@]}"; do
        if [[ "\${MENU_IDS[i]}" == docker ]]; then
          menu_toggle_at "\$i"
          break
        fi
      done
      menu_apply_selection
      (IFS=' '; printf '%s\\n' "\${COMPONENTS[*]}")
    `)
    expect(status).toBe(0)
    expect(stdout.trim().split(/\s+/)).toContain('docker')
  })

  it('refuses an empty selection', () => {
    const { status, stderr } = menuScript(`
      menu_reset_defaults
      for i in "\${!MENU_SELECTED[@]}"; do
        MENU_SELECTED[i]=0
      done
      menu_apply_selection
    `)
    expect(status).toBe(1)
    expect(stderr).toContain('No components were selected')
  })
})

describe.skipIf(process.platform !== 'linux')('passwords (dry run)', () => {
  const isRoot = userInfo().username === 'root'

  it('sets an unset root password to the user password when automated', () => {
    const { status, output } = installer(
      ['--user-password', SECRET, '--dry-run', '--yes'],
      { shadow: ROOT_UNSET },
    )
    expect(status).toBe(0)
    if (!isRoot) expect(output).toContain('Root has no password; setting it to the user password.')
    expect(output).toContain('set password for root')
    expect(output).toContain('Passwords configured; no components were selected.')
    expect(output).not.toContain(SECRET)
  })

  it('treats a bare "!" as no password', () => {
    const { output } = installer(['--user-password', SECRET, '--dry-run'], { shadow: ROOT_LOCKED_EMPTY })
    expect(output).toContain('set password for root')
  })

  it.skipIf(isRoot)('sets the user password and leaves an existing root password alone', () => {
    const { status, output } = installer(['--user-password', SECRET, '--dry-run'], { shadow: ROOT_SET })
    expect(status).toBe(0)
    expect(output).toContain('Root already has a password.')
    expect(output).not.toContain('set password for root')
    expect(output).toContain(`set password for ${userInfo().username}`)
    expect(output).not.toContain(SECRET)
  })

  it('overwrites root when --root-password is explicit', () => {
    const { output } = installer(['--root-password', SECRET, '--dry-run'], { shadow: ROOT_SET })
    expect(output).toContain('set password for root')
    expect(output).not.toContain(SECRET)
  })

  it('--password sets both accounts', () => {
    const { output } = installer(['--password', SECRET, '--dry-run'], { shadow: ROOT_UNSET })
    expect(output).toContain('set password for root')
    if (!isRoot) expect(output).toContain(`set password for ${userInfo().username}`)
  })

  it('reads SETUP_PASSWORD from the environment', () => {
    const { output } = installer(['--dry-run', '--components', 'fish'], {
      shadow: ROOT_UNSET,
      env: { SETUP_PASSWORD: SECRET },
    })
    expect(output).toContain('set password for root')
    expect(output).not.toContain(SECRET)
  })

  it('reports an unset root password when none was given', () => {
    const { status, output } = installer(['--dry-run', '--components', 'fish'], { shadow: ROOT_UNSET })
    expect(status).toBe(0)
    expect(output).toContain('Dry run: root has no password')
  })

  it('rejects a password containing a line break', () => {
    const { status, stderr } = installer(['--password', 'a\nb', '--dry-run'], { shadow: ROOT_UNSET })
    expect(status).toBe(1)
    expect(stderr).toContain('must not contain a line break')
  })

  it('plans every "all" component without changing anything', () => {
    const { status, output } = installer(['--components', 'all', '--dry-run', '--yes'], { shadow: ROOT_SET })
    expect(status).toBe(0)
    for (const heading of ['Fish shell', 'Nushell', 'Neovim', 'Helix', 'Yazi', 'Node.js', 'Bun', 'Starship']) {
      expect(output).toContain(heading)
    }
  })
})
