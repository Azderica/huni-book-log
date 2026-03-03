'use client';

import { useEffect, useState } from 'react';
import { BookNote } from '@/types';
import { useRouter } from 'next/navigation';
import NoteForm from '@/components/NoteForm';

const SOURCE_LABEL: Record<BookNote['source'], string> = {
  web: '웹',
  notion: '노션',
  telegram: '텔레그램',
};

export default function NoteDetailPage({ params }: { params: { id: string } }) {
  const [note, setNote] = useState<BookNote | null>(null);
  const [editing, setEditing] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch(`/api/notes/${params.id}`)
      .then(res => {
        if (!res.ok) { setNotFound(true); return null; }
        return res.json();
      })
      .then(data => { if (data) setNote(data); });
  }, [params.id]);

  async function handleDelete() {
    if (!confirm('이 메모를 삭제하시겠습니까?')) return;
    await fetch(`/api/notes/${params.id}`, { method: 'DELETE' });
    router.push('/');
  }

  if (notFound) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400 text-sm">메모를 찾을 수 없습니다.</p>
        <a href="/" className="text-blue-600 text-sm mt-2 block">목록으로 →</a>
      </div>
    );
  }

  if (!note) {
    return <div className="text-center text-gray-400 py-20 text-sm">불러오는 중...</div>;
  }

  if (editing) {
    return (
      <div>
        <div className="mb-6">
          <button onClick={() => setEditing(false)} className="text-sm text-gray-500 hover:text-gray-700">
            ← 취소
          </button>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">메모 편집</h1>
        </div>
        <NoteForm initialData={note} noteId={note.id} />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <a href="/" className="text-sm text-gray-500 hover:text-gray-700">
          ← 목록으로
        </a>
        <div className="flex gap-2">
          <button
            onClick={() => setEditing(true)}
            className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors"
          >
            편집
          </button>
          <button
            onClick={handleDelete}
            className="border border-red-200 text-red-500 px-4 py-2 rounded-lg text-sm hover:bg-red-50 transition-colors"
          >
            삭제
          </button>
        </div>
      </div>

      <h1 className="text-2xl font-bold text-gray-900 mb-1">{note.bookTitle}</h1>
      {note.author && note.author !== '미상' && (
        <p className="text-gray-500 text-sm mb-4">{note.author}</p>
      )}

      {note.tags.length > 0 && (
        <div className="flex gap-2 mb-6 flex-wrap">
          {note.tags.map(tag => (
            <span key={tag} className="bg-blue-50 text-blue-700 text-xs px-3 py-1 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      )}

      {note.refinedNote && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-purple-700 mb-3 flex items-center gap-1">
            ✨ Claude가 정리한 메모
          </h2>
          <div className="bg-purple-50 border border-purple-100 rounded-xl p-6">
            <pre className="whitespace-pre-wrap font-sans text-sm text-gray-800 leading-relaxed">
              {note.refinedNote}
            </pre>
          </div>
        </div>
      )}

      <div>
        <h2 className="text-sm font-semibold text-gray-500 mb-3">원본 메모</h2>
        <div className="bg-gray-50 border border-gray-100 rounded-xl p-6">
          <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700 leading-relaxed">
            {note.originalNote}
          </pre>
        </div>
      </div>

      <p className="text-xs text-gray-400 mt-6">
        {new Date(note.createdAt).toLocaleDateString('ko-KR', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
        {' · '}출처: {SOURCE_LABEL[note.source]}
        {note.updatedAt !== note.createdAt &&
          ` · 수정됨: ${new Date(note.updatedAt).toLocaleDateString('ko-KR')}`}
      </p>
    </div>
  );
}
