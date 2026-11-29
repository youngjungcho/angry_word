import { getRepo } from '@/lib/repo'
import { createPublishHandler } from '@/lib/handlers/publish'

export async function POST(req: Request, ctx: RouteContext<'/api/rant/[id]/publish'>) {
  const { id } = await ctx.params
  return createPublishHandler({ repo: getRepo() })(req, id)
}
