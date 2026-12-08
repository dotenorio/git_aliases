#!/usr/bin/env node
import { run } from './lib/cli.js'

try {
  process.exitCode = run(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
