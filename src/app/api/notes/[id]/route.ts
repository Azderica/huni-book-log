import { NextResponse } from 'next/server';
import { getNoteById, updateNote, deleteNote } from '@/lib/notes';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const note = getNoteById(params.id);
  if (!note) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(note);
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const body = await request.json();
  const note = updateNote(params.id, body);
  if (!note) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(note);
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const success = deleteNote(params.id);
  if (!success) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true });
}
