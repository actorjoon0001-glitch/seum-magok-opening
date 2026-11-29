/** 마지막 글자에 받침이 있는지 (한글·숫자·영문 일부) */
export function hasFinalConsonant(word: string): boolean {
  const ch = word.trim().slice(-1);
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 !== 0;
  // 숫자 읽기: 0영 1일 2이 3삼 4사 5오 6육 7칠 8팔 9구
  if (/[0-9]/.test(ch)) return '013678'.includes(ch);
  if (/[a-zA-Z]/.test(ch)) return 'lmnrLMNR'.includes(ch);
  return false;
}

/** 조사 붙이기: josa('주방', '과', '와') → '주방과' */
export function josa(word: string, withFinal: string, withoutFinal: string): string {
  return word + (hasFinalConsonant(word) ? withFinal : withoutFinal);
}
