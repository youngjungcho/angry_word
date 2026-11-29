import { targetMeta, type ConcreteStyle, type SafetyLabel, type TargetType } from '@/lib/domain'

/**
 * AI를 쓸 수 없을 때(결제 미등록, 장애 등) 보여 주는 기본 답변.
 * {who}는 호칭 또는 대상 이름으로 바뀐다.
 */
export const FALLBACK_TEMPLATES: Record<ConcreteStyle, string[]> = {
  kneel: [
    '(무릎을 꿇으며) {who}입니다... 제가 미쳤었습니다. 앞으로 금요일엔 4시에 먼저 퇴근시켜 드리고, 법카로 치킨 쏘겠습니다. 제발 한 번만 용서해 주십쇼!',
    '(바닥에 이마를 박으며) 전부 제 잘못입니다! 오늘부터 결재는 보지도 않고 승인하겠습니다. 연차도 쓰고 싶은 만큼 쓰세요. 아니, 제가 대신 출근하겠습니다!',
    '{who}, 지금 두 손 모아 싹싹 빌고 있습니다... 회식은 영원히 없애고, 단톡방 알림도 밤 10시 이후엔 절대 안 보내겠습니다. 한 번만 봐주세요 ㅠㅠ',
    '(무릎 꿇고 커피 대령) 아메리카노 샷 추가로 준비했습니다. 앞으로 제가 매일 아침 사 오겠습니다. 그러니까 제발... 화 풀어 주세요...',
    '제가 감히 그런 짓을 했다니 믿을 수가 없습니다. 반성의 의미로 오늘 야근은 제가 혼자 다 하겠습니다. 님은 지금 당장 칼퇴하세요!',
    '(엎드려 절하며) {who} 백 번 잘못했습니다. 다음 주 월요일 오전 회의는 취소하고, 그 시간에 브런치 쿠폰 드리겠습니다. 받아만 주십쇼!',
  ],
  sob: [
    '흑흑... {who}입니다. 어젯밤 이 글을 읽고 밤새 울었습니다 ㅠㅠ 제가 그동안 얼마나 못되게 굴었는지 이제야 깨달았어요. 반성문 A4 열 장 써서 내일 책상에 올려 둘게요...',
    '(콧물 훌쩍) 미안해요... 진짜 미안해요... 제가 왜 그랬는지 모르겠어요 ㅠㅠㅠ 앞으로 금요일 오후엔 아무 일도 안 시킬게요. 흐어엉...',
    '{who}는 오늘 회사 화장실에서 30분째 울고 있습니다... 제가 한 말들이 하나하나 떠올라서 너무 부끄러워요 ㅠㅠ 다시는 안 그럴게요, 약속해요...',
    '[반성문] 하나. 퇴근 5분 전에 일 주지 않겠습니다. 둘. 주말에 연락하지 않겠습니다. 셋. 남의 공 가로채지 않겠습니다... 흑흑 쓰다 보니 너무 많아요 ㅠㅠ',
    '엉엉... 이 글 보고 제 인생을 돌아봤어요. 저 같은 사람이 {who}라니 말도 안 돼요 ㅠㅠ 오늘부터 착하게 살겠습니다. 휴지 한 통 다 썼어요...',
    '(눈물 콧물 범벅) 님... 그동안 고생 많으셨죠... 제가 다 알아요... 이제라도 깨달아서 다행이에요 ㅠㅠ 다음 달 연봉 협상은 무조건 님 편 들게요...',
  ],
  cider: [
    '[속보] 오늘 오전 {who}가 전 직원 앞에서 "제가 다 틀렸습니다"라고 공개 사과했다. 이후 일주일간 회의실 예약과 복사 담당을 맡게 되었으며, 사무실에는 박수가 쏟아졌다.',
    '그날 오후, {who}는 엘리베이터에서 대표님과 단둘이 마주쳤다. 대표님이 물었다. "요즘 팀 분위기가 왜 이렇게 안 좋아?" {who}는 아무 말도 못 하고 땀만 뻘뻘 흘렸다. 님은 그날 칼퇴했다.',
    '회식 자리, {who}가 노래방 마이크를 잡았다. 그런데 반주가 나오자마자 정전이 됐고, 다시 불이 켜졌을 땐 모두가 님의 노래에만 박수를 치고 있었다. {who}는 조용히 탬버린만 흔들었다.',
    '{who}는 다음 날 아침, 자기 자리에서 "오늘의 반성 과제" 쪽지를 발견했다. 내용: 팀원 전원에게 커피 돌리기, 금요일 회의 금지 서약서 쓰기. {who}는 눈물을 머금고 모두 수행했다.',
    '월요일 아침 조회 시간, 사내 방송에서 {who}의 목소리가 흘러나왔다. "그동안 제가 너무했습니다... 이번 주는 모두 4시 퇴근입니다." 사무실은 환호성으로 가득 찼다.',
    '그 후 {who}는 3일 연속 아침 7시에 출근해 사무실 청소를 했다. 아무도 시키지 않았다. 양심이 시켰다. 님은 그 모습을 보며 따뜻한 라테를 마셨다.',
  ],
}

const TARGET_BONUS: Record<TargetType, string[]> = {
  boss: ['(추신: 다음 인사평가 제 손으로 S 드리겠습니다.)', '(추신: 앞으로 "내가 왕년에~" 이야기는 금지어로 지정했습니다.)'],
  peer: ['(추신: 탕비실 간식 제 돈으로 채워 놓겠습니다.)', '(추신: 다음 발표 자료는 제가 다 만들고 이름은 님으로 올리겠습니다.)'],
  junior: ['(추신: 내일부터 "네 알겠습니다"만 하겠습니다.)', '(추신: 점심 메뉴 결정권 영구 양도합니다.)'],
  client: ['(추신: 수정 요청은 딱 한 번만 하겠습니다. 진짜로요.)', '(추신: 단가는 올려 드리고 마감은 늘려 드리겠습니다.)'],
  company: ['(추신: 이번 달 월급에 보너스 넣어 두었습니다. -회사 올림)', '(추신: 사내 메신저 "읽음" 표시 기능 삭제했습니다. -회사 올림)'],
  custom: ['(추신: 다시는 그러지 않겠습니다. 진심입니다.)', '(추신: 앞으로 잘하겠습니다. 지켜봐 주세요.)'],
}

const JOSA: Record<string, [string, string]> = { 가: ['이', '가'], 는: ['은', '는'], 를: ['을', '를'], 와: ['과', '와'] }

/** 마지막 글자에 받침이 있는지 (한글이 아니면 받침 없음으로 본다) */
function hasBatchim(word: string): boolean {
  const code = word.charCodeAt(word.length - 1) - 0xac00
  return code >= 0 && code <= 11171 && code % 28 !== 0
}

/** 템플릿의 {who}가/는/를/와 를 호칭 받침에 맞는 조사로 바꾼다 */
function withJosa(template: string, who: string): string {
  const b = hasBatchim(who)
  return template
    .replace(/\{who\}(가|는|를|와)/g, (_, j: string) => who + JOSA[j][b ? 0 : 1])
    .replaceAll('{who}', who)
}

export function fallbackReaction(
  input: { targetType: TargetType; targetLabel: string | null | undefined; style: ConcreteStyle },
  rand: () => number = Math.random,
): string {
  const pick = <T,>(xs: T[]) => xs[Math.min(xs.length - 1, Math.floor(rand() * xs.length))]
  const who = input.targetLabel?.trim() || targetMeta(input.targetType).label
  const body = withJosa(pick(FALLBACK_TEMPLATES[input.style]), who)
  return `${body}\n${pick(TARGET_BONUS[input.targetType])}`
}

// 위기 신호: 관용 표현("피곤해 죽겠다")은 제외하고 명확한 표현만 잡는다
const CRISIS = /(죽고\s*싶|자살|자해|목숨을\s*끊|뛰어내리고\s*싶|살기\s*싫|사라지고\s*싶)/

/**
 * AI 분류를 쓸 수 없을 때의 최소 안전 분류.
 * 실명 추출은 못 하므로 공개 시 마스킹은 성+직함·연락처 규칙과 사용자의 미리보기 확인에 의존한다.
 */
export function localClassify(content: string): { label: SafetyLabel; names: string[] } {
  return { label: CRISIS.test(content) ? 'crisis' : 'ok', names: [] }
}
