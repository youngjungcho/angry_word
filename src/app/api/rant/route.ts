import { getRepo } from '@/lib/repo'
import { createRantHandler } from './handler'

export const maxDuration = 60

export async function POST(req: Request) {
  return createRantHandler({ repo: getRepo() })(req)
}
