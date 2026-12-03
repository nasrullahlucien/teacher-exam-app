import type { Question } from '../types'

/**
 * Patterns of choice text that depend on fixed choice positions
 * (e.g. "ถูกทั้งข้อ ก และ ข", "ไม่มีข้อใดถูก", "ถูกทุกข้อ").
 * If any choice contains these, we keep the original order to preserve logic.
 */
const RELATIVE_PATTERNS = [
  /ข้อ\s*[กขคงจฉชซฌ]/,
  /ทั้ง\s*[กขคงจฉชซฌ]/,
  /ถูกทั้งข้อ/,
  /เหมือนข้อ\s*[กขคงจฉชซฌ]/,
  /ถูกทุกข้อ/,
  /ผิดทุกข้อ/,
  /ไม่มีข้อถูก/,
  /ไม่มีข้อใดถูก/,
  /ไม่มีข้อใดกล่าวถูก/,
  /ไม่มีข้อใดกล่าวไม่ถูก/,
  /\ball of the above\b/i,
  /\bnone of the above\b/i,
  /\bboth\s+[A-D]\s+and\s+[A-D]\b/i
]

export function canShuffleChoices(choices?: string[], explanation?: string): boolean {
  if (!choices || choices.length <= 1) return false
  if (choices.some((c) => RELATIVE_PATTERNS.some((pattern) => pattern.test(c)))) {
    return false
  }
  // If explanation contains a letter-by-letter breakdown of choices (e.g. "ก. ผิด ... ข. ถูก" or "A. ... B. ..."),
  // preserve original choice order so the explanation letters remain accurate.
  if (
    explanation &&
    (/(?:วิเคราะห์ตัวเลือก|(?:^|\n)\s*[-•]?\s*(?:ข้อ\s*)?ก\.\s*(?:ถูก|ผิด|ไม่ถูก))/.test(explanation) ||
      /(?:^|\n|\s)A\.\s[\s\S]*?(?:^|\n|\s)B\.\s/.test(explanation) ||
      /ข้อ\s*A[\s\S]*?ข้อ\s*B/.test(explanation))
  ) {
    return false
  }
  return true
}

export const THAI_CHOICE_LABELS = ['ก', 'ข', 'ค', 'ง', 'จ', 'ฉ', 'ช', 'ซ', 'ฌ']
export const ENG_CHOICE_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I']

export function getChoiceLabels(subjectId?: string): string[] {
  return subjectId === 'ka-english' ? ENG_CHOICE_LABELS : THAI_CHOICE_LABELS
}

/**
 * Shuffles choices of a single question and recalculates the answer index,
 * dynamically updating the explanation's referenced choice letters if present.
 */
export function shuffleQuestionChoices(question: Question): Question {
  if (!canShuffleChoices(question.choices, question.explanation)) {
    return { ...question }
  }

  const n = question.choices.length
  const indices = Array.from({ length: n }, (_, i) => i)

  // Fisher-Yates shuffle
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = indices[i]
    indices[i] = indices[j]
    indices[j] = temp
  }

  const newChoices = indices.map((i) => question.choices[i])
  const oldAnswer = question.answer
  const newAnswer = indices.indexOf(oldAnswer)

  let explanation = question.explanation
  if (explanation && oldAnswer !== newAnswer) {
    const oldThai = THAI_CHOICE_LABELS[oldAnswer]
    const newThai = THAI_CHOICE_LABELS[newAnswer]
    if (oldThai && newThai) {
      explanation = explanation
        .replace(new RegExp(`เฉลยข้อ\\s*${oldThai}`, 'g'), `เฉลยข้อ ${newThai}`)
        .replace(new RegExp(`ตอบข้อ\\s*${oldThai}`, 'g'), `ตอบข้อ ${newThai}`)
        .replace(new RegExp(`ข้อ\\s*${oldThai}\\.`, 'g'), `ข้อ ${newThai}.`)
        .replace(new RegExp(`ข้อ\\s*${oldThai}\\s*ถูก`, 'g'), `ข้อ ${newThai} ถูก`)
    }
    if (question.subject === 'ka-english') {
      const oldEng = ENG_CHOICE_LABELS[oldAnswer]
      const newEng = ENG_CHOICE_LABELS[newAnswer]
      if (oldEng && newEng) {
        explanation = explanation
          .replace(new RegExp(`เฉลย(?:ข้อ)?\\s*${oldEng}\\b`, 'g'), `เฉลย ${newEng}`)
          .replace(new RegExp(`ตอบ(?:ข้อ)?\\s*${oldEng}\\b`, 'g'), `ตอบ ${newEng}`)
          .replace(new RegExp(`ข้อ\\s*${oldEng}\\.`, 'g'), `ข้อ ${newEng}.`)
          .replace(new RegExp(`ข้อ\\s*${oldEng}\\s*ถูก`, 'g'), `ข้อ ${newEng} ถูก`)
      }
    }
  }

  return {
    ...question,
    choices: newChoices,
    answer: newAnswer,
    explanation
  }
}
