import { promises as fs } from 'fs'
import path from 'path'

// Dev only: the raked rest lab saves here. The latest keeper goes to src/lib/rest-pattern.json (what
// the homepage would import), and every save is kept in design-intent/raked-rest-exploration/saved.json.
const KEEPER = 'src/lib/rest-pattern.json'
const LOG = 'design-intent/raked-rest-exploration/saved.json'
const root = process.cwd()

async function readLog(): Promise<unknown[]> {
  try {
    return JSON.parse(await fs.readFile(path.join(root, LOG), 'utf8'))
  } catch {
    return []
  }
}

const devOnly = () => (process.env.NODE_ENV === 'development' ? null : new Response(null, { status: 404 }))

export async function GET() {
  return devOnly() ?? Response.json({ saved: await readLog() })
}

export async function POST(req: Request) {
  const blocked = devOnly()
  if (blocked) return blocked
  const config = await req.json()
  const entry = { ...config, savedAt: new Date().toISOString() }
  const saved = [...(await readLog()), entry]
  await fs.writeFile(path.join(root, KEEPER), JSON.stringify(config, null, 2) + '\n')
  await fs.writeFile(path.join(root, LOG), JSON.stringify(saved, null, 2) + '\n')
  return Response.json({ saved, paths: [KEEPER, LOG] })
}
