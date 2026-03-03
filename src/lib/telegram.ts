export async function sendTelegramMessage(chatId: number | string, text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error('TELEGRAM_BOT_TOKEN not set');

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'Markdown' }),
  });

  if (!res.ok) throw new Error(`Telegram API error: ${res.status}`);
  return res.json();
}

export function parseTelegramNote(text: string): {
  bookTitle: string;
  author: string;
  note: string;
} {
  // 구조화된 형식 파싱: "책: 제목\n저자: 이름\n메모: ..."
  const bookMatch = text.match(/(?:책|책제목|book)[:：]\s*(.+)/i);
  const authorMatch = text.match(/(?:저자|author)[:：]\s*(.+)/i);
  const noteMatch = text.match(/(?:메모|note|내용)[:：]\s*([\s\S]+)/i);

  if (bookMatch && noteMatch) {
    return {
      bookTitle: bookMatch[1].trim(),
      author: authorMatch ? authorMatch[1].trim() : '미상',
      note: noteMatch[1].trim(),
    };
  }

  // 구조 없으면 전체 메시지를 메모로 처리
  return {
    bookTitle: '제목 미정',
    author: '미상',
    note: text,
  };
}
