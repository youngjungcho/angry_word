import type { Metadata } from 'next'

export const metadata: Metadata = { title: '개인정보처리방침' }

export default function Privacy() {
  return (
    <article className="space-y-4 text-sm leading-relaxed">
      <h1 className="font-display text-2xl text-bamboo-deep">개인정보처리방침</h1>
      <p className="text-xs text-muted">시행일: 2026년 12월 1일</p>
      <section className="space-y-1">
        <h2 className="font-bold">1. 수집하는 정보</h2>
        <ul className="list-disc pl-5">
          <li>익명 기기 식별자(쿠키): 내 기록 조회, 하루 무료 횟수 계산, 공감 중복 방지에 사용</li>
          <li>IP 주소의 해시값: 무료 횟수 남용 방지에 사용 (원래 IP는 저장하지 않음)</li>
          <li>이용자가 작성한 글과 AI 반응</li>
        </ul>
        <p>회원가입이 없으며 이름, 이메일, 전화번호를 수집하지 않습니다.</p>
      </section>
      <section className="space-y-1">
        <h2 className="font-bold">2. 처리 위탁</h2>
        <ul className="list-disc pl-5">
          <li>AI 반응 생성: Vercel AI Gateway를 통해 Anthropic(Claude)에 작성 글이 전달됩니다.</li>
          <li>데이터 보관: Supabase</li>
          <li>호스팅: Vercel</li>
          <li>광고: Google AdSense (광고 쿠키를 사용할 수 있습니다)</li>
        </ul>
      </section>
      <section className="space-y-1">
        <h2 className="font-bold">3. 보관 및 삭제</h2>
        <p>작성한 글은 &apos;내 기록&apos;에서 언제든 삭제할 수 있습니다. 무료 횟수 기록(기기 식별자·IP 해시와 날짜별 횟수)은 남용 방지 외의 목적으로 사용하지 않습니다.</p>
      </section>
      <section className="space-y-1">
        <h2 className="font-bold">4. 문의</h2>
        <p>개인정보 관련 문의는 서비스 운영자에게 연락해 주세요. (연락처는 정식 출시 전에 기재)</p>
      </section>
    </article>
  )
}
