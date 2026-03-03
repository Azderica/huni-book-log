import { NextResponse } from 'next/server';
import { createNote } from '@/lib/notes';
import { sendTelegramMessage, parseTelegramNote } from '@/lib/telegram';
import { refineBookNote } from '@/lib/claude';

export async function POST(request: Request) {
  // 웹훅 보안 토큰 검증
  const secretToken = request.headers.get('x-telegram-bot-api-secret-token');
  if (process.env.TELEGRAM_SECRET_TOKEN && secretToken !== process.env.TELEGRAM_SECRET_TOKEN) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const message = body.message;

  if (!message?.text || !message?.chat?.id) {
    return NextResponse.json({ ok: true });
  }

  const chatId = message.chat.id;
  const text = message.text as string;

  // 명령어 처리
  if (text === '/start') {
    await sendTelegramMessage(
      chatId,
      '안녕하세요! 책 메모 봇입니다 📚\n\n' +
        '메모를 보내주시면 Claude가 자동으로 정리해드립니다.\n\n' +
        '*구조화된 형식 (권장):*\n' +
        '```\n책: 클린코드\n저자: 로버트 마틴\n메모: 함수는 한 가지 일만 해야 한다...\n```\n\n' +
        '또는 자유롭게 메모를 보내주세요!'
    );
    return NextResponse.json({ ok: true });
  }

  if (text.startsWith('/')) {
    return NextResponse.json({ ok: true });
  }

  try {
    await sendTelegramMessage(chatId, '📝 메모를 저장하고 정리하는 중...');

    const parsed = parseTelegramNote(text);
    let refinedNote = '';

    if (process.env.ANTHROPIC_API_KEY) {
      refinedNote = await refineBookNote(parsed.bookTitle, parsed.author, parsed.note);
    }

    createNote({
      bookTitle: parsed.bookTitle,
      author: parsed.author,
      originalNote: parsed.note,
      refinedNote,
      tags: [],
      source: 'telegram',
    });

    const preview = refinedNote
      ? refinedNote.substring(0, 200) + (refinedNote.length > 200 ? '...' : '')
      : parsed.note.substring(0, 200);

    await sendTelegramMessage(
      chatId,
      `✅ *${parsed.bookTitle}* 메모가 저장되었습니다!\n\n${refinedNote ? '✨ 정리된 내용:\n' + preview : preview}`
    );
  } catch (error) {
    console.error('Telegram webhook error:', error);
    await sendTelegramMessage(chatId, '❌ 메모 저장 중 오류가 발생했습니다. 다시 시도해주세요.');
  }

  return NextResponse.json({ ok: true });
}
