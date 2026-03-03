'use client';

import { useState } from 'react';
import { BookNote } from '@/types';
import { useRouter } from 'next/navigation';

interface Props {
  initialData?: Partial<BookNote>;
  noteId?: string;
}

export default function NoteForm({ initialData, noteId }: Props) {
  const router = useRouter();
  const [bookTitle, setBookTitle] = useState(initialData?.bookTitle ?? '');
  const [author, setAuthor] = useState(initialData?.author ?? '');
  const [originalNote, setOriginalNote] = useState(initialData?.originalNote ?? '');
  const [refinedNote, setRefinedNote] = useState(initialData?.refinedNote ?? '');
  const [tags, setTags] = useState(initialData?.tags?.join(', ') ?? '');
  const [refining, setRefining] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refineError, setRefineError] = useState('');

  async function handleRefine() {
    if (!originalNote.trim()) return;
    setRefining(true);
    setRefineError('');
    try {
      const res = await fetch('/api/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookTitle, author, originalNote }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setRefinedNote(data.refinedNote);
    } catch (e: any) {
      setRefineError(e.message || '메모 정리 중 오류가 발생했습니다.');
    } finally {
      setRefining(false);
    }
  }

  async function handleSave() {
    if (!bookTitle.trim() || !originalNote.trim()) return;
    setSaving(true);
    try {
      const url = noteId ? `/api/notes/${noteId}` : '/api/notes';
      const method = noteId ? 'PUT' : 'POST';
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookTitle,
          author,
          originalNote,
          refinedNote,
          tags: tags.split(',').map(t => t.trim()).filter(Boolean),
          source: initialData?.source || 'web',
        }),
      });
      router.push('/');
    } catch {
      alert('저장 중 오류가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            책 제목 <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={bookTitle}
            onChange={e => setBookTitle(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            placeholder="책 제목을 입력하세요"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">저자</label>
          <input
            type="text"
            value={author}
            onChange={e => setAuthor(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            placeholder="저자명"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          원본 메모 <span className="text-red-400">*</span>
        </label>
        <textarea
          value={originalNote}
          onChange={e => setOriginalNote(e.target.value)}
          rows={8}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white resize-y"
          placeholder="책을 읽으면서 메모한 내용을 자유롭게 입력하세요..."
        />
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-500">
          {refineError && <span className="text-red-500">{refineError}</span>}
        </div>
        <button
          onClick={handleRefine}
          disabled={refining || !originalNote.trim()}
          className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors flex items-center gap-1.5"
        >
          {refining ? (
            <>
              <span className="animate-spin">⟳</span> 정리 중...
            </>
          ) : (
            '✨ Claude로 메모 정리'
          )}
        </button>
      </div>

      {refinedNote && (
        <div>
          <label className="block text-sm font-medium text-purple-700 mb-1.5">
            ✨ 정리된 메모 (편집 가능)
          </label>
          <textarea
            value={refinedNote}
            onChange={e => setRefinedNote(e.target.value)}
            rows={10}
            className="w-full border border-purple-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 bg-purple-50 resize-y"
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">태그</label>
        <input
          type="text"
          value={tags}
          onChange={e => setTags(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          placeholder="쉼표로 구분 (예: 개발, 클린코드, 리팩토링)"
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          onClick={() => router.back()}
          className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          취소
        </button>
        <button
          onClick={handleSave}
          disabled={saving || !bookTitle.trim() || !originalNote.trim()}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {saving ? '저장 중...' : noteId ? '수정 완료' : '저장'}
        </button>
      </div>
    </div>
  );
}
