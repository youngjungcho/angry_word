import { getRepo } from '@/lib/repo'
import { createListHandler } from '@/lib/handlers/posts'

export async function GET(req: Request) {
  return createListHandler({ repo: getRepo() })(req)
}
