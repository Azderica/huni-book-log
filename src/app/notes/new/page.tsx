import NoteForm from '@/components/NoteForm';

export default function NewNotePage() {
  return (
    <div>
      <div className="mb-6">
        <a href="/" className="text-sm text-gray-500 hover:text-gray-700">
          ← 목록으로
        </a>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">새 책 메모</h1>
      </div>
      <NoteForm />
    </div>
  );
}
