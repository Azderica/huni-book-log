'use client';

import { BookNote } from '@/types';

interface Props {
  note: BookNote;
  onDelete: () => void;
}

const SOURCE_BADGE: Record<BookNote['source'], { label: string; className: string }> = {
  web: { label: '웹', className: 'bg-gray-100 text-gray-600' },
  notion: { label: '노션', className: 'bg-orange-50 text-orange-600' },
  telegram: { label: '텔레그램', className: 'bg-blue-50 text-blue-600' },
};

export default function NoteCard({ note, onDelete }: Props) {
  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault();
    if (!confirm('이 메모를 삭제하시겠습니까?')) return;
    await fetch(`/api/notes/${note.id}`, { method: 'DELETE' });
    onDelete();
  }

  const badge = SOURCE_BADGE[note.source];
  const preview = note.refinedNote || note.originalNote;

  return (
    <a href={`/notes/${note.id}`} className="block group">
      <div className="bg-white border border-gray-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-sm transition-all">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge.className}`}>
                {badge.label}
              </span>
              {note.refinedNote && (
                <span className="text-xs text-purple-600">✨ 정리됨</span>
              )}
            </div>
            <h2 className="text-base font-semibold text-gray-900 group-hover:text-blue-700 truncate">
              {note.bookTitle}
            </h2>
            {note.author && note.author !== '미상' && (
              <p className="text-xs text-gray-500 mt-0.5">{note.author}</p>
            )}
            <p className="text-sm text-gray-600 mt-2 line-clamp-2 leading-relaxed">
              {preview}
            </p>
            {note.tags.length > 0 && (
              <div className="flex gap-1.5 mt-3 flex-wrap">
                {note.tags.map(tag => (
                  <span
                    key={tag}
                    className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
          <button
            onClick={handleDelete}
            className="text-gray-300 hover:text-red-400 transition-colors text-sm shrink-0 pt-1"
            aria-label="삭제"
          >
            ✕
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-3">
          {new Date(note.createdAt).toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>
    </a>
  );
}
