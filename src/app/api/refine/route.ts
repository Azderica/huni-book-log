import { NextResponse } from 'next/server';
import { refineBookNote } from '@/lib/claude';

export async function POST(request: Request) {
  const { bookTitle, author, originalNote } = await request.json();

  if (!originalNote?.trim()) {
    return NextResponse.json({ error: '메모 내용이 없습니다.' }, { status: 400 });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY가 설정되지 않았습니다.' }, { status: 500 });
  }

  const refinedNote = await refineBookNote(
    bookTitle || '제목 미정',
    author || '미상',
    originalNote
  );

  return NextResponse.json({ refinedNote });
}
