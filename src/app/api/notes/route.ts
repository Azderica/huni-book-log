import { NextResponse } from 'next/server';
import { getAllNotes, createNote } from '@/lib/notes';

export async function GET() {
  const notes = getAllNotes();
  return NextResponse.json(notes);
}

export async function POST(request: Request) {
  const body = await request.json();
  const note = createNote({
    bookTitle: body.bookTitle || '제목 미정',
    author: body.author || '미상',
    originalNote: body.originalNote || '',
    refinedNote: body.refinedNote || '',
    tags: body.tags || [],
    source: body.source || 'web',
    notionPageId: body.notionPageId,
  });
  return NextResponse.json(note, { status: 201 });
}
