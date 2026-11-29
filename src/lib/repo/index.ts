import { createMemoryRepo } from './memory'
import { createSupabaseRepo } from './supabase'
import type { Repo } from './types'

const g = globalThis as unknown as { __awRepo?: Repo }

/** Supabase 환경변수가 있으면 Supabase, 없으면 프로세스 메모리 저장소(로컬 개발용). */
export function getRepo(): Repo {
  if (g.__awRepo) return g.__awRepo
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  g.__awRepo = url && key ? createSupabaseRepo(url, key) : createMemoryRepo()
  return g.__awRepo
}

export type { Repo, Rant, Post, NewRant } from './types'
