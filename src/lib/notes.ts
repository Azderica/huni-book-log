import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { BookNote } from '@/types';

const DATA_FILE = path.join(process.cwd(), 'data', 'notes.json');

function ensureDataFile() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
  }
}

export function getAllNotes(): BookNote[] {
  ensureDataFile();
  const data = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(data);
}

export function getNoteById(id: string): BookNote | undefined {
  return getAllNotes().find(note => note.id === id);
}

export function createNote(data: Omit<BookNote, 'id' | 'createdAt' | 'updatedAt'>): BookNote {
  const notes = getAllNotes();
  const note: BookNote = {
    ...data,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  notes.unshift(note);
  fs.writeFileSync(DATA_FILE, JSON.stringify(notes, null, 2));
  return note;
}

export function updateNote(id: string, data: Partial<BookNote>): BookNote | null {
  const notes = getAllNotes();
  const index = notes.findIndex(note => note.id === id);
  if (index === -1) return null;
  notes[index] = { ...notes[index], ...data, updatedAt: new Date().toISOString() };
  fs.writeFileSync(DATA_FILE, JSON.stringify(notes, null, 2));
  return notes[index];
}

export function deleteNote(id: string): boolean {
  const notes = getAllNotes();
  const index = notes.findIndex(note => note.id === id);
  if (index === -1) return false;
  notes.splice(index, 1);
  fs.writeFileSync(DATA_FILE, JSON.stringify(notes, null, 2));
  return true;
}
