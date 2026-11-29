const SURNAMES = '김이박최정강조윤장임한오서신권황안송류전홍고문양손배백허유남심노하곽성차주우구민진나지엄채원천방공현함변염여추도소석선설마길연위표명기반왕금옥육인맹제모탁국어은편용예봉경'
const TITLES = '본부장|부장|차장|과장|대리|팀장|실장|사장|상무|전무|이사|주임|사원|대표|회장|선배|매니저|책임|선임|수석|파트장|센터장'

const PHONE = /(?:\+82[\s-]?|(?<![\d+])0)1[016789][\s.-]?\d{3,4}[\s.-]?\d{4}(?!\d)|(?<!\d)0\d{1,2}[\s.-]\d{3,4}[\s.-]\d{4}(?!\d)/g
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g
const SURNAME_TITLE = new RegExp(`(?<![가-힣])([${SURNAMES}])(${TITLES})`, 'g')
const PERSON_NAME = new RegExp(`^[${SURNAMES}][가-힣]{1,3}$`)

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function maskOf(term: string): string | null {
  const t = term.trim()
  if (!t || t.includes('○')) return null
  if (/^[가-힣]{2,4}$/.test(t) && PERSON_NAME.test(t)) return `${t[0]}○○`
  return '○○회사'
}

export interface MaskOptions {
  /** 사용자가 입력한 호칭 등. 성+직함 또는 3글자 인명일 때만 가린다. */
  extraTerms?: string[]
  /** AI가 본문에서 추출한 인명·회사명 */
  names?: string[]
}

export function maskText(text: string, opts: MaskOptions = {}): string {
  let out = text.replace(PHONE, '***-****-****').replace(EMAIL, '***@***')

  const replacements = new Map<string, string>()
  for (const n of opts.names ?? []) {
    const m = maskOf(n)
    if (m && n.trim().length >= 2) replacements.set(n.trim(), m)
  }
  for (const raw of opts.extraTerms ?? []) {
    const t = raw.trim()
    if (/^[가-힣]{3}$/.test(t) && PERSON_NAME.test(t) && !new RegExp(`^.(?:${TITLES})`).test(t)) {
      replacements.set(t, `${t[0]}○○`)
    }
  }
  // 긴 것부터 치환해야 '김철수'가 '김철'보다 먼저 처리된다
  for (const [from, to] of [...replacements].sort((a, b) => b[0].length - a[0].length)) {
    out = out.replace(new RegExp(escape(from), 'g'), to)
  }
  return out.replace(SURNAME_TITLE, '$1○○ $2')
}
