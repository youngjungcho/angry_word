export function CrisisNotice({ onBack }: { onBack?: () => void }) {
  return (
    <section className="rounded-3xl border border-line bg-surface p-5 space-y-3">
      <h2 className="font-display text-xl text-bamboo-deep">🌿 오늘 정말 많이 힘드셨죠</h2>
      <p className="text-sm leading-relaxed">
        여기까지 털어놓은 것만으로도 잘하셨어요. 지금 마음이 많이 무거우면 혼자 버티지 말고 이야기 나눠 주세요.
        24시간 언제든 연결돼요.
      </p>
      <ul className="space-y-2 text-sm">
        <li>
          <a className="font-bold text-bamboo-deep underline" href="tel:109">📞 자살예방상담전화 109</a>
        </li>
        <li>
          <a className="font-bold text-bamboo-deep underline" href="tel:15770199">📞 정신건강위기상담 1577-0199</a>
        </li>
      </ul>
      {onBack && (
        <button type="button" onClick={onBack} className="text-sm text-muted underline">
          다른 이야기 적기
        </button>
      )}
    </section>
  )
}
