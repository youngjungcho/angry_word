import { getRepo } from '@/lib/repo'
import { devModels } from '@/lib/ai/dev-model'
import { createPublishHandler } from '@/lib/handlers/publish'

export async function POST(req: Request, ctx: RouteContext<'/api/rant/[id]/publish'>) {
  const { id } = await ctx.params
  const { classifyModel } = await devModels()
  return createPublishHandler({ repo: getRepo(), classifyModel })(req, id)
}
