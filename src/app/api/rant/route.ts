import { getRepo } from '@/lib/repo'
import { devModels } from '@/lib/ai/dev-model'
import { createRantHandler } from './handler'

export const maxDuration = 60

export async function POST(req: Request) {
  return createRantHandler({ repo: getRepo(), ...(await devModels()) })(req)
}
