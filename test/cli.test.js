import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { run, runGit } from '../lib/cli.js'
import { ALIASES } from '../lib/aliases.js'

// Every test gets its own global git config, so the real one is never touched.
let dir
let config
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'git_aliases-'))
  config = path.join(dir, 'gitconfig')
  writeFileSync(config, '')
  process.env.GIT_CONFIG_GLOBAL = config
  process.env.GIT_CONFIG_NOSYSTEM = '1'
})

const quiet = { log: () => {} }
const get = name => runGit(['config', '--global', '--get', `alias.${name}`])

test('adds every alias to the global config', () => {
  assert.equal(run([], quiet), 0)
  for (const [name, value] of Object.entries(ALIASES)) assert.equal(get(name), value, name)
})

test('keeps the aliases you already have', () => {
  runGit(['config', '--global', 'alias.co', 'commit'])
  runGit(['config', '--global', 'alias.mine', 'log -1'])
  const lines = []
  run([], { log: line => lines.push(line) })
  assert.equal(get('co'), 'commit')
  assert.equal(get('mine'), 'log -1')
  assert.equal(get('st'), 'status')
  assert.ok(lines.some(line => line.includes('yours: commit')))
})

test('--force replaces aliases with the same name but keeps the others', () => {
  runGit(['config', '--global', 'alias.co', 'commit'])
  runGit(['config', '--global', 'alias.mine', 'log -1'])
  run(['--force'], quiet)
  assert.equal(get('co'), 'checkout')
  assert.equal(get('mine'), 'log -1')
})

test('--dry-run and --list change nothing', () => {
  run(['--dry-run'], quiet)
  run(['--list'], quiet)
  assert.equal(readFileSync(config, 'utf8'), '')
})

test('--remove removes only the unchanged aliases', () => {
  run([], quiet)
  runGit(['config', '--global', 'alias.st', 'status -sb'])
  run(['--remove'], quiet)
  assert.equal(get('co'), null)
  assert.equal(get('st'), 'status -sb')
})

test('unknown options are rejected', () => {
  assert.equal(run(['--nope'], quiet), 1)
  assert.equal(readFileSync(config, 'utf8'), '')
})

test('the aliases work in a real repository', () => {
  run([], quiet)
  const repo = path.join(dir, 'repo')
  const git = (...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' })
  execFileSync('git', ['init', '-q', repo])
  git('config', 'user.email', 'test@example.com')
  git('config', 'user.name', 'Test')
  writeFileSync(path.join(repo, 'a.txt'), 'a')
  git('ad')
  git('cm', 'first commit')
  git('cb', 'feature')
  assert.match(git('lg'), /first commit \| Test/)
  assert.match(git('ss'), /^$/)
  assert.match(git('br'), /\* feature/)
  assert.match(git('al'), /alias\.co checkout/)
})
