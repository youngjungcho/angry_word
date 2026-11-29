import { getRepo } from '@/lib/repo'
import { createReportHandler } from '@/lib/handlers/posts'

export async function POST(req: Request, ctx: RouteContext<'/api/posts/[id]/report'>) {
  const { id } = await ctx.params
  return createReportHandler({ repo: getRepo() })(req, id)
}
