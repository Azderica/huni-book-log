import Anthropic from '@anthropic-ai/sdk';

export async function refineBookNote(
  bookTitle: string,
  author: string,
  rawNote: string
): Promise<string> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const message = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 2048,
    messages: [
      {
        role: 'user',
        content: `다음은 "${bookTitle}"${author !== '미상' ? ` (저자: ${author})` : ''}에 대한 책 메모입니다.

이 메모를 아래 기준으로 깔끔하게 정리해주세요:
1. 핵심 인사이트와 개념을 명확하게 구조화
2. 중요한 내용은 불릿 포인트로 정리
3. 마크다운 형식 사용 (## 소제목, - 불릿, **강조** 등)
4. 원본의 핵심 내용은 모두 포함
5. 자연스러운 한국어로 작성

원본 메모:
${rawNote}

정리된 메모:`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response type');
  return content.text;
}
