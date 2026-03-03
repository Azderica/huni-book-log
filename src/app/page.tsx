'use client';

import { useState, useEffect } from 'react';
import { BookNote } from '@/types';
import NoteCard from '@/components/NoteCard';

export default function HomePage() {
  const [notes, setNotes] = useState<BookNote[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetchNotes();
  }, []);

  async function fetchNotes() {
    const res = await fetch('/api/notes');
    const data = await res.json();
    setNotes(data);
    setLoading(false);
  }

  async function syncNotion() {
    setSyncing(true);
    try {
      const res = await fetch('/api/sync/notion', { method: 'POST' });
      const data = await res.json();
      if (data.error) {
        alert(`노션 동기화 실패: ${data.error}`);
      } else {
        alert(`노션에서 ${data.synced}개의 메모를 가져왔습니다.`);
        fetchNotes();
      }
    } catch {
      alert('노션 동기화 중 오류가 발생했습니다.');
    } finally {
      setSyncing(false);
    }
  }

  const filtered = notes.filter(
    n =>
      n.bookTitle.toLowerCase().includes(search.toLowerCase()) ||
      n.author.toLowerCase().includes(search.toLowerCase()) ||
      n.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );

  const sourceCount = (source: BookNote['source']) =>
    notes.filter(n => n.source === source).length;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">책 메모 모음</h1>
        <div className="flex gap-4 text-sm text-gray-500">
          <span>총 {notes.length}개</span>
          {sourceCount('notion') > 0 && <span>노션 {sourceCount('notion')}개</span>}
          {sourceCount('telegram') > 0 && <span>텔레그램 {sourceCount('telegram')}개</span>}
        </div>
      </div>

      <div className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="책 제목, 저자, 태그로 검색..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
        <button
          onClick={syncNotion}
          disabled={syncing}
          className="border border-gray-300 bg-white text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors whitespace-nowrap"
        >
          {syncing ? '동기화 중...' : '노션 동기화'}
        </button>
      </div>

      {loading ? (
        <div className="text-center text-gray-400 py-20 text-sm">불러오는 중...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-400 text-sm mb-3">
            {search ? '검색 결과가 없습니다.' : '아직 메모가 없습니다.'}
          </p>
          {!search && (
            <a href="/notes/new" className="text-blue-600 text-sm hover:underline">
              첫 번째 책 메모 작성하기 →
            </a>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(note => (
            <NoteCard key={note.id} note={note} onDelete={fetchNotes} />
          ))}
        </div>
      )}
    </div>
  );
}
