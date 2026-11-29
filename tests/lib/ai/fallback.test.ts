import { describe, expect, it } from 'vitest'
import { FALLBACK_TEMPLATES, detectTopic, fallbackReaction, localClassify } from '@/lib/ai/fallback'

describe('fallbackReaction', () => {
  it('대상×스타일 조합마다 기본 답변이 4개 이상', () => {
    for (const target of ['boss', 'peer', 'junior', 'client', 'company', 'custom'] as const) {
      for (const style of ['kneel', 'sincere', 'sob', 'cider'] as const) {
        expect(FALLBACK_TEMPLATES[target][style].length, `${target}/${style}`).toBeGreaterThanOrEqual(4)
      }
    }
  })
  it('대상에 맞는 답변이 나온다 (회사는 회사로서, 후배는 후배로서)', () => {
    const company = fallbackReaction({ targetType: 'company', targetLabel: null, style: 'kneel' }, () => 0)
    expect(company).toContain('회사')
    const junior = fallbackReaction({ targetType: 'junior', targetLabel: null, style: 'kneel' }, () => 0)
    expect(junior).toMatch(/선배/)
    const client = fallbackReaction({ targetType: 'client', targetLabel: null, style: 'kneel' }, () => 0)
    expect(client).toMatch(/계약|수정|단가|마감/)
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

describe('내용에 맞는 추신', () => {
  it.each([
    ['금요일 6시에 회의 잡지 마세요', 'meeting'],
    ['매일 야근 시키지 마', 'overtime'],
    ['주말에 카톡 좀 하지 마세요', 'weekend'],
    ['월급 좀 올려줘', 'pay'],
    ['회식 강요 그만', 'dinner'],
    ['내 공을 가로채지 마', 'credit'],
    ['그냥 다 싫다', null],
    ['기술 문서 좀 읽어', null],
  ])('%s → %s', (text, topic) => {
    expect(detectTopic(text)).toBe(topic)
  })
  it('주제가 있으면 그 주제 약속이 들어간다', () => {
    const t = fallbackReaction({ targetType: 'boss', targetLabel: null, style: 'kneel', content: '매일 야근 시키지 마' }, () => 0)
    expect(t).toMatch(/야근|퇴근|6시/)
  })
})

describe('호칭이 없을 때 부르는 이름', () => {
  it('분류 이름 대신 자연스러운 호칭을 쓴다', () => {
    const t = fallbackReaction({ targetType: 'client', targetLabel: null, style: 'cider' }, () => 0)
    expect(t).not.toContain('거래처·고객')
    expect(t).toContain('거래처 담당자')
    const b = fallbackReaction({ targetType: 'boss', targetLabel: '', style: 'cider' }, () => 0)
    expect(b).toContain('부장님')
  })
})

describe('진지하게', () => {
  it('유머 표현 없이 진지한 사과와 진지한 약속', () => {
    for (let r = 0; r < 1; r += 0.25) {
      const t = fallbackReaction({ targetType: 'boss', targetLabel: null, style: 'sincere', content: '매일 야근 시키지 마세요' }, () => r)
      expect(t).not.toMatch(/ㅠ|흑흑|엉엉|법카|치킨|\(추신/)
      expect(t).toMatch(/죄송|사과/)
      expect(t).toMatch(/야근|퇴근|업무 시간|일정/)
    }
  })
})

describe('동료에게는 끝까지 반말', () => {
  it.each(['회의 때마다 말 끊지 마', '야근 좀 그만', '주말에 연락하지 마', '그냥 싫어'])('%s', (content) => {
    for (let r = 0; r < 1; r += 0.25) {
      const t = fallbackReaction({ targetType: 'peer', targetLabel: null, style: 'sincere', content }, () => r)
      expect(t).not.toMatch(/습니다|겠어요|드리/)
    }
  })
})
