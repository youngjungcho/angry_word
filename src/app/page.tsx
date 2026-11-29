import { RantForm } from '@/components/RantForm'

export default function Home() {
  return (
    <div className="space-y-6">
      <header className="space-y-1 pt-2">
        <h1 className="font-display text-3xl text-bamboo-deep">🌲 앵그리워드</h1>
        <p className="text-sm text-muted">
          상사한테 못 한 말, 여기 외치면 <b className="text-foreground">그 사람이 대신 싹싹 빌어요.</b>
        </p>
      </header>
      <RantForm />
    </div>
  )
}
