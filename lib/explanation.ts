const bare = (text: string) => text.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9']+/g, ' ').trim();

/** 모델이 하지 않은 수정을 설명하거나 영어로 답하는 것을 서버에서 막는다. */
export function safeExplanation(sentence: string, corrected: string, explanation: string) {
  if (bare(sentence) === bare(corrected)) {
    return sentence.trim() === corrected.trim()
      ? '고칠 부분이 없는 자연스러운 문장이에요.'
      : '단어와 문법은 맞아요. 문장 부호나 대소문자만 다듬었어요.';
  }
  return /[가-힣]/.test(explanation) ? explanation : '교정 전후의 색으로 표시한 부분을 비교해 보세요.';
}
