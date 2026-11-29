import { getRepo } from '@/lib/repo'
import { createDeleteHandler } from '@/lib/handlers/publish'

export async function DELETE(req: Request, ctx: RouteContext<'/api/rant/[id]'>) {
  const { id } = await ctx.params
  return createDeleteHandler({ repo: getRepo() })(req, id)
}
