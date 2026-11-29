import { describe, expect, it } from 'vitest'
import { FALLBACK_TEMPLATES, fallbackReaction, localClassify } from '@/lib/ai/fallback'

describe('fallbackReaction', () => {
  it('스타일마다 기본 답변이 5개 이상', () => {
    for (const style of ['kneel', 'sob', 'cider'] as const) {
      expect(FALLBACK_TEMPLATES[style].length).toBeGreaterThanOrEqual(5)
    }
  })
  it('호칭이 있으면 호칭으로, 없으면 대상 이름으로 부른다', () => {
    const a = fallbackReaction({ targetType: 'boss', targetLabel: '김부장', style: 'cider' }, () => 0)
    expect(a).toContain('김부장')
    expect(a).not.toContain('{who}')
    const b = fallbackReaction({ targetType: 'client', targetLabel: null, style: 'kneel' }, () => 0)
    expect(b).not.toContain('{who}')
    expect(b.length).toBeGreaterThan(20)
  })
  it('같은 난수면 같은 답변', () => {
    const i = { targetType: 'peer' as const, targetLabel: null, style: 'sob' as const }
    expect(fallbackReaction(i, () => 0.5)).toBe(fallbackReaction(i, () => 0.5))
  })
})

describe('localClassify', () => {
  it.each(['다 죽고 싶다', '자살하고 싶어', '자해했어'])('%s → crisis', (t) => {
    expect(localClassify(t).label).toBe('crisis')
  })
  it('평범한 화풀이는 ok', () => {
    expect(localClassify('금요일 6시에 회의 잡지 마세요 진짜').label).toBe('ok')
  })
  it('죽겠다 같은 관용 표현은 ok', () => {
    expect(localClassify('야근 때문에 피곤해 죽겠다').label).toBe('ok')
  })
})

describe('조사 처리', () => {
  it('받침 있는 호칭 뒤에는 이/은/을/과', () => {
    const t = fallbackReaction({ targetType: 'boss', targetLabel: '김부장', style: 'cider' }, () => 0.4)
    expect(t).not.toMatch(/김부장(가|는|를|와)(?=[ ,.])/)
  })
  it('받침 없는 호칭 뒤에는 가/는/를/와', () => {
    const t = fallbackReaction({ targetType: 'boss', targetLabel: '김대리', style: 'cider' }, () => 0.4)
    expect(t).not.toMatch(/김대리(이|은|을|과)[ ,.]/)
  })
  it('한글이 아닌 호칭도 깨지지 않는다', () => {
    const t = fallbackReaction({ targetType: 'boss', targetLabel: 'CEO', style: 'cider' }, () => 0.4)
    expect(t).toContain('CEO')
    expect(t).not.toContain('{')
  })
})
