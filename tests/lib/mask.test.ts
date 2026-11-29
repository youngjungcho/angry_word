import { describe, expect, it } from 'vitest'
import { maskText } from '@/lib/mask'

describe('maskText', () => {
  it('전화번호와 이메일', () => {
    expect(maskText('010-1234-5678로 연락')).toBe('***-****-****로 연락')
    expect(maskText('01012345678')).toBe('***-****-****')
    expect(maskText('a@b.com')).toBe('***@***')
    expect(maskText('010 1234 5678 연락')).toBe('***-****-**** 연락')
    expect(maskText('+82 10-1234-5678')).toBe('***-****-****')
    expect(maskText('+821012345678')).toBe('***-****-****')
  })
  it('인명은 성만 남긴다', () => {
    expect(maskText('김철수 부장 진짜', { names: ['김철수'] })).toBe('김○○ 부장 진짜')
  })
  it('회사명은 ○○회사', () => {
    expect(maskText('삼성전자 다님', { names: ['삼성전자'] })).toBe('○○회사 다님')
  })
  it('호칭도 가린다', () => {
    expect(maskText('김부장 싫어', { extraTerms: ['김부장'] })).toBe('김○○ 부장 싫어')
    expect(maskText('박과장님 왜요', { extraTerms: ['박과장'] })).toBe('박○○ 과장님 왜요')
  })
  it('직함만 있는 호칭은 그대로 둔다', () => {
    expect(maskText('부장님 왜요', { extraTerms: ['부장님'] })).toBe('부장님 왜요')
    expect(maskText('옆자리 빌런', { extraTerms: ['옆자리 빌런'] })).toBe('옆자리 빌런')
  })
  it('멱등', () => {
    const o = { names: ['김철수', '삼성전자'], extraTerms: ['김부장'] }
    const x = '김철수 김부장 삼성전자 010-1111-2222'
    expect(maskText(maskText(x, o), o)).toBe(maskText(x, o))
  })
})
