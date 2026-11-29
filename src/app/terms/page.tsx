import type { Metadata } from 'next'

export const metadata: Metadata = { title: '이용약관' }

export default function Terms() {
  return (
    <article className="prose-sm space-y-4 text-sm leading-relaxed">
      <h1 className="font-display text-2xl text-bamboo-deep">이용약관</h1>
      <p className="text-xs text-muted">시행일: 2026년 12월 1일</p>
      <section className="space-y-1">
        <h2 className="font-bold">1. 서비스 소개</h2>
        <p>앵그리워드(이하 &quot;서비스&quot;)는 직장인이 하고 싶은 말을 익명으로 적고, AI가 만든 유머 반응을 받아 보는 오락 서비스입니다. AI 반응은 모두 지어낸 유머이며 실제 인물이나 회사의 말·행동이 아닙니다.</p>
      </section>
      <section className="space-y-1">
        <h2 className="font-bold">2. 이용자의 의무</h2>
        <ul className="list-disc pl-5">
          <li>실존 인물이나 회사를 특정할 수 있는 정보(실명, 회사명, 연락처, 주소 등)를 숲에 공개하지 않습니다.</li>
          <li>성적인 내용, 혐오 표현, 실제 위협, 타인의 명예를 훼손하는 내용을 게시하지 않습니다.</li>
          <li>게시물로 인해 발생하는 법적 책임은 작성자에게 있습니다.</li>
        </ul>
      </section>
      <section className="space-y-1">
        <h2 className="font-bold">3. 게시물 관리</h2>
        <p>서비스는 공개 전 실명·회사명·연락처를 자동으로 가리지만 완벽하지 않을 수 있습니다. 신고가 누적되거나 약관을 위반한 게시물은 사전 통지 없이 숨기거나 삭제할 수 있습니다.</p>
      </section>
      <section className="space-y-1">
        <h2 className="font-bold">4. 이용 제한</h2>
        <p>현재 AI 반응 생성은 무료이며 횟수 제한이 없습니다. 다만 서비스 운영 상황에 따라 하루 이용 횟수를 정할 수 있고, 비정상적인 이용이 확인되면 이용을 제한할 수 있습니다.</p>
      </section>
      <section className="space-y-1">
        <h2 className="font-bold">5. 광고</h2>
        <p>서비스는 무료 제공을 위해 광고를 게재할 수 있습니다.</p>
      </section>
      <section className="space-y-1">
        <h2 className="font-bold">6. 면책</h2>
        <p>서비스는 오락 목적으로 제공되며, AI 반응의 내용에 대해 사실성이나 특정 목적 적합성을 보장하지 않습니다.</p>
      </section>
    </article>
  )
}
