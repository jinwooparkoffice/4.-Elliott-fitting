import { spawn } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import process from 'node:process'
import readline from 'node:readline'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const rootDir = dirname(__dirname)
const isMacMode = process.argv.includes('--mac')
const pnpmCommand = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm'

const processes = [
  {
    name: 'backend',
    command: process.execPath,
    args: [
      resolve(rootDir, 'scripts', 'run-backend.mjs'),
      ...(isMacMode ? ['--prefer-python3'] : []),
    ],
  },
  {
    name: 'frontend',
    command: pnpmCommand,
    args: ['run', 'dev'],
  },
]

const children = []
let isShuttingDown = false
let exitCode = 0

function prefixStream(name, stream) {
  if (!stream) {
    return
  }

  const rl = readline.createInterface({ input: stream })
  rl.on('line', (line) => {
    console.log(`[${name}] ${line}`)
  })
}

function shutdown(signal = 'SIGTERM') {
  if (isShuttingDown) {
    return
  }

  isShuttingDown = true

  for (const child of children) {
    if (!child.killed) {
      child.kill(signal)
    }
  }
}

for (const processConfig of processes) {
  const child = spawn(processConfig.command, processConfig.args, {
    cwd: rootDir,
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  child.processName = processConfig.name
  children.push(child)

  prefixStream(processConfig.name, child.stdout)
  prefixStream(processConfig.name, child.stderr)

  child.on('exit', (code, signal) => {
    if (signal && exitCode === 0) {
      exitCode = 1
    }

    if (typeof code === 'number' && code !== 0 && exitCode === 0) {
      exitCode = code
    }

    shutdown()

    const allExited = children.every((runningChild) => runningChild.exitCode !== null || runningChild.signalCode !== null)
    if (allExited) {
      process.exit(exitCode)
    }
  })

  child.on('error', (error) => {
    console.error(`[${processConfig.name}] 시작 실패: ${error.message}`)
    exitCode = 1
    shutdown()
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
