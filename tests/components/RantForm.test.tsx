// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RantForm } from '@/components/RantForm'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function streamResponse(text: string, headers: Record<string, string>) {
  return new Response(text, { status: 200, headers })
}

describe('RantForm', () => {
  it('대상을 고르기 전에는 제출 불가, 입력은 500자 제한', async () => {
    render(<RantForm />)
    const submit = screen.getByRole('button', { name: /숲에 외치기/ })
    expect(submit).toBeDisabled()
    expect(screen.getByPlaceholderText(/참지 말고 다 적으세요/)).toHaveAttribute('maxLength', '500')
  })

  it('제출하면 기본 random 스타일로 요청하고 반응을 보여준다', async () => {
    const fetchMock = vi.fn(async () =>
      streamResponse('제가 잘못했습니다', { 'x-rant-id': 'r1', 'x-safety': 'ok', 'x-remaining': '2', 'x-style': 'kneel' }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()
    render(<RantForm />)
    await user.click(screen.getByRole('button', { name: /상사/ }))
    await user.type(screen.getByPlaceholderText(/참지 말고/), '야근 그만')
    await user.click(screen.getByRole('button', { name: /숲에 외치기/ }))
    await waitFor(() => expect(screen.getByText('제가 잘못했습니다')).toBeInTheDocument())
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(JSON.parse(init.body as string)).toMatchObject({ targetType: 'boss', content: '야근 그만', style: 'random' })
    expect(screen.getByText(/오늘 남은 무료 2회/)).toBeInTheDocument()
  })

  it('429면 무료 횟수 소진 안내', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ error: '오늘 무료 횟수를 다 썼어요' }, { status: 429 })))
    const user = userEvent.setup()
    render(<RantForm />)
    await user.click(screen.getByRole('button', { name: /동료/ }))
    await user.type(screen.getByPlaceholderText(/참지 말고/), '회의록 좀')
    await user.click(screen.getByRole('button', { name: /숲에 외치기/ }))
    await waitFor(() => expect(screen.getByText(/오늘 무료 횟수를 다 썼어요/)).toBeInTheDocument())
  })

  it('crisis면 상담 안내', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ crisis: true })))
    const user = userEvent.setup()
    render(<RantForm />)
    await user.click(screen.getByRole('button', { name: /회사 그 자체/ }))
    await user.type(screen.getByPlaceholderText(/참지 말고/), '다 그만두고 싶다')
    await user.click(screen.getByRole('button', { name: /숲에 외치기/ }))
    await waitFor(() => expect(screen.getByText(/109/)).toBeInTheDocument())
  })
})

describe('RantForm 스트림 오류', () => {
  it('스트림 도중 끊기면 오류 안내, 게시 버튼 없음', async () => {
    const body = new ReadableStream({
      start(c) {
        c.enqueue(new TextEncoder().encode('제가 '))
        c.error(new Error('boom'))
      },
    })
    vi.stubGlobal('fetch', vi.fn(async () => new Response(body, { headers: { 'x-rant-id': 'r1', 'x-safety': 'ok', 'x-remaining': '2' } })))
    const user = userEvent.setup()
    render(<RantForm />)
    await user.click(screen.getByRole('button', { name: /상사/ }))
    await user.type(screen.getByPlaceholderText(/참지 말고/), '야근')
    await user.click(screen.getByRole('button', { name: /숲에 외치기/ }))
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('AI가 잠시 도망갔어요'))
    expect(screen.queryByRole('button', { name: /숲에 올리기/ })).toBeNull()
  })
})

describe('RantForm 기본 답변', () => {
  it('x-fallback이면 기본 답변 안내를 보여 준다', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('(무릎을 꿇으며) 잘못했습니다', { headers: { 'x-rant-id': 'r1', 'x-safety': 'ok', 'x-remaining': '2', 'x-fallback': '1' } })))
    const user = userEvent.setup()
    render(<RantForm />)
    await user.click(screen.getByRole('button', { name: /상사/ }))
    await user.type(screen.getByPlaceholderText(/참지 말고/), '야근')
    await user.click(screen.getByRole('button', { name: /숲에 외치기/ }))
    await waitFor(() => expect(screen.getByText(/기본 답변/)).toBeInTheDocument())
  })
})
