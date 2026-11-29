/** 기록을 허용하는 이벤트 이름. 아무 이름이나 DB에 쌓이지 않도록 목록으로 제한한다. */
export const ALLOWED_EVENTS = ['locked_special:chairman', 'locked_special:mom', 'locked_special:news'] as const

export function isAllowedEvent(name: unknown): name is (typeof ALLOWED_EVENTS)[number] {
  return typeof name === 'string' && (ALLOWED_EVENTS as readonly string[]).includes(name)
}
