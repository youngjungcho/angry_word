import { getRepo } from '@/lib/repo'
import { createReactionHandler } from '@/lib/handlers/posts'

export async function POST(req: Request, ctx: RouteContext<'/api/posts/[id]/reaction'>) {
  const { id } = await ctx.params
  return createReactionHandler({ repo: getRepo() })(req, id)
}
