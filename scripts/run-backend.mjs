import { spawn, spawnSync } from 'node:child_process'

const preferPython3 = process.argv.includes('--prefer-python3')
const port = process.env.PORT || '8000'

const candidateDefinitions = preferPython3
  ? [
      { command: 'python3', probeArgs: ['--version'], runPrefix: [] },
      { command: 'python', probeArgs: ['--version'], runPrefix: [] },
      { command: 'py', probeArgs: ['-3', '--version'], runPrefix: ['-3'] },
    ]
  : [
      { command: 'python', probeArgs: ['--version'], runPrefix: [] },
      { command: 'py', probeArgs: ['-3', '--version'], runPrefix: ['-3'] },
      { command: 'python3', probeArgs: ['--version'], runPrefix: [] },
    ]

function resolvePythonCommand() {
  for (const candidate of candidateDefinitions) {
    const result = spawnSync(candidate.command, candidate.probeArgs, {
      stdio: 'ignore',
    })

    if (result.status === 0) {
      return candidate
    }
  }

  return null
}

const python = resolvePythonCommand()

if (!python) {
  console.error('Python 3 실행 파일을 찾지 못했습니다.')
  console.error('macOS: `python3 -m pip install -r requirements.txt` 후 `pnpm run dev:all:mac`를 실행하세요.')
  console.error('Windows: `python -m pip install -r requirements.txt` 후 `pnpm run dev:all`를 실행하세요.')
  process.exit(1)
}

const backendArgs = [
  ...python.runPrefix,
  '-m',
  'uvicorn',
  'api.index:app',
  '--host',
  '0.0.0.0',
  '--port',
  port,
]

const child = spawn(python.command, backendArgs, {
  stdio: 'inherit',
  env: process.env,
})

const forwardSignal = (signal) => {
  if (!child.killed) {
    child.kill(signal)
  }
}

process.on('SIGINT', () => forwardSignal('SIGINT'))
process.on('SIGTERM', () => forwardSignal('SIGTERM'))

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal)
    return
  }

  process.exit(code ?? 0)
})

child.on('error', (error) => {
  console.error('백엔드 서버를 시작하지 못했습니다:', error.message)
  process.exit(1)
})
