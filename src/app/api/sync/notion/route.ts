import { NextResponse } from 'next/server';
import { fetchNotionDatabase, getNotionPageContent, extractNoteInfo } from '@/lib/notion';
import { createNote, getAllNotes } from '@/lib/notes';
import { refineBookNote } from '@/lib/claude';

export async function POST() {
  const databaseId = process.env.NOTION_DATABASE_ID;
  if (!databaseId) {
    return NextResponse.json({ error: 'NOTION_DATABASE_ID가 설정되지 않았습니다.' }, { status: 400 });
  }

  const pages = await fetchNotionDatabase(databaseId);

  const existingNotes = getAllNotes();
  const existingNotionIds = new Set(
    existingNotes.filter(n => n.notionPageId).map(n => n.notionPageId!)
  );

  let synced = 0;
  for (const page of pages) {
    const p = page as any;
    if (existingNotionIds.has(p.id)) continue;

    const { title, author } = extractNoteInfo(p);
    const content = await getNotionPageContent(p.id);

    if (!content.trim()) continue;

    let refinedNote = '';
    if (process.env.ANTHROPIC_API_KEY) {
      refinedNote = await refineBookNote(title, author, content);
    }

    createNote({
      bookTitle: title,
      author,
      originalNote: content,
      refinedNote,
      tags: [],
      source: 'notion',
      notionPageId: p.id,
    });

    synced++;
  }

  return NextResponse.json({ synced });
}
