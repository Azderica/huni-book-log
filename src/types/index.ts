export interface BookNote {
  id: string;
  bookTitle: string;
  author: string;
  originalNote: string;
  refinedNote: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  source: 'web' | 'notion' | 'telegram';
  notionPageId?: string;
}
