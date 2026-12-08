import { execFileSync } from 'node:child_process'
import { ALIASES } from './aliases.js'

export const HELP = `Usage: git_aliases [options]

Creates short git aliases (git co, git st, git lg...) in your global git
config. Aliases you already have are kept unless you pass --force.

Options:
  --list      Show the aliases and exit, without changing anything
  --dry-run   Show what would change, without changing anything
  --force     Replace aliases you already have with the same name
  --remove    Remove the aliases this tool created (only those unchanged)
  --help      Show this help
`

// Runs git and returns its output, or null when git exits with an error
// (git config exits with 1 when a key is not set).
export function runGit (args, options = {}) {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...options }).trim()
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error('git was not found. Install it first: https://git-scm.com')
    return null
  }
}

function plan (git, { force, remove }) {
  return Object.entries(ALIASES).map(([name, value]) => {
    const current = git(['config', '--global', '--get', `alias.${name}`])
    if (remove) {
      return { name, value, action: current === value ? 'remove' : 'skip', current }
    }
    if (current === value) return { name, value, action: 'same', current }
    if (current === null) return { name, value, action: 'add', current }
    return { name, value, action: force ? 'replace' : 'keep', current }
  })
}

const LABELS = {
  add: '+ added   ',
  replace: '~ replaced',
  same: '= already ',
  keep: '! kept    ',
  remove: '- removed ',
  skip: '  skipped '
}

export function run (argv, { git = runGit, log = console.log } = {}) {
  const flags = new Set(argv)
  const unknown = argv.filter(arg => !['--list', '--dry-run', '--force', '--remove', '--help', '-h'].includes(arg))
  if (unknown.length) {
    log(`Unknown option: ${unknown.join(' ')}\n\n${HELP}`)
    return 1
  }
  if (flags.has('--help') || flags.has('-h')) {
    log(HELP)
    return 0
  }
  if (flags.has('--list')) {
    for (const [name, value] of Object.entries(ALIASES)) log(`git ${name.padEnd(5)} -> git ${value}`)
    return 0
  }

  const dryRun = flags.has('--dry-run')
  const steps = plan(git, { force: flags.has('--force'), remove: flags.has('--remove') })

  for (const step of steps) {
    if (!dryRun && (step.action === 'add' || step.action === 'replace')) {
      git(['config', '--global', `alias.${step.name}`, step.value])
    }
    if (!dryRun && step.action === 'remove') {
      git(['config', '--global', '--unset', `alias.${step.name}`])
    }
    const note = step.action === 'keep' || step.action === 'skip'
      ? ` (yours: ${step.current ?? 'not set'})`
      : ''
    log(`${LABELS[step.action]} git ${step.name.padEnd(5)} -> git ${step.value}${note}`)
  }

  const kept = steps.filter(step => step.action === 'keep').length
  log('')
  if (dryRun) log('Dry run: nothing was changed.')
  if (kept) log(`${kept} alias(es) you already had were kept. Use --force to replace them.`)
  if (!dryRun && !flags.has('--remove')) log('Done! Try: git st')
  return 0
}
