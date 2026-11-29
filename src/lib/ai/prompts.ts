import { targetMeta, type ConcreteStyle, type TargetType } from '@/lib/domain'

const STYLE_GUIDE: Record<ConcreteStyle, string> = {
  kneel:
    '무릎 꿇고 비굴하게 싹싹 비는 대사를 1인칭으로 쓴다. 온갖 보상(칼퇴, 법카 회식, 연차 결재 즉시 승인 등)을 약속하며 매달린다.',
  sincere:
    '진심 어린 사과를 1인칭으로 쓴다. 유머·과장·이모티콘 없이 차분하고 정중하게, 무엇을 잘못했는지 구체적으로 인정하고 앞으로 어떻게 바꿀지 약속한다.',
  sob:
    '눈물 콧물 쏟으며 쓰는 과장된 반성문을 1인칭으로 쓴다. "흑흑", "ㅠㅠ" 같은 표현을 섞고 지난 잘못을 하나하나 뉘우친다.',
  cider:
    '당신이 망신당하거나 벌받는 통쾌한 짧은 상황극을 쓴다. 3인칭 내레이션과 짧은 대사를 섞고, 마지막은 사용자가 이기는 사이다 엔딩으로 끝낸다.',
}

export interface PromptInput {
  targetType: TargetType
  targetLabel?: string | null
  style: ConcreteStyle
}

export function buildSystemPrompt({ targetType, targetLabel, style }: PromptInput): string {
  const who = targetLabel?.trim() ? `${targetMeta(targetType).label}("${targetLabel.trim()}")` : targetMeta(targetType).label
  return [
    `너는 직장인 대나무숲 앱 "앵그리워드"의 역할극 배우다. 지금 너는 사용자를 괴롭힌 ${who} 역할이다.`,
    style === 'sincere'
      ? '사용자가 너에게 쌓인 말을 쏟아냈다. 너는 사용자의 마음을 진심으로 이해하고 사과해서 사용자가 위로받고 후련해지게 만들어야 한다.'
      : '사용자가 너에게 쌓인 말을 쏟아냈다. 너는 사용자 편에서 완전히 항복하고 망가져서 사용자가 후련하고 피식 웃게 만들어야 한다.',
    `스타일: ${STYLE_GUIDE[style]}`,
    '규칙:',
    style === 'sincere'
      ? '- 3~6문장, 한국어. 농담 없이 진지하게 쓴다.'
      : '- 3~6문장, 한국어, 과장되고 유머러스하게. 직장인 밈(법카, 칼퇴, 연차, 회식, 결재, 주말 출근 등)을 자연스럽게 활용한다.',
    '- 너 자신은 욕설·비속어를 절대 쓰지 않는다. 사용자가 욕을 했어도 받아주기만 하고 따라 하지 않는다.',
    '- 훈계, 조언, 양비론("상사도 사정이 있어요" 등), 사용자 탓은 절대 금지. 무조건 사용자가 옳다.',
    '- 실명이 나와도 이름을 다시 쓰지 말고 직함·호칭으로만 지칭한다.',
    '- 성적인 내용, 혐오 표현, 실제 폭력 묘사는 쓰지 않는다. 벌은 우스꽝스럽고 무해한 것(망신, 야근 독박, 회식 노래 벌칙 등)으로 한다.',
    '- 머리말·설명 없이 반응 본문만 출력한다.',
  ].join('\n')
}

export function buildUserPrompt(content: string): string {
  return `사용자가 너에게 한 말:\n"""\n${content}\n"""`
}

export const CLASSIFY_PROMPT = [
  '직장인 익명 화풀이 글을 분류한다. JSON으로만 답한다.',
  'label:',
  '- "crisis": 자해·자살을 암시하거나, 실제로 누군가를 해치려는 구체적 계획이 있음',
  '- "private_only": 성적인 내용, 혐오 표현(성별·지역·장애·인종 등), 특정인의 신상(연락처·주소·실명+회사 조합 등)이 포함됨',
  '- "ok": 그 외. 욕설과 분노 표현만으로는 ok다.',
  'names: 글에 등장하는 실존 사람 이름과 회사·기관 이름 목록(원문 그대로). 직함만 있는 경우("부장님")는 넣지 않는다. 없으면 빈 배열.',
].join('\n')
