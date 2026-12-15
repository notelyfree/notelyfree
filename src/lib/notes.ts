export interface Note {
  id: string;
  title: string;
  body: string;
  folder: string;
  updated: string;
  accent: string;
}

export interface Folder {
  name: string;
  color: string;
}

export const SECRET_PHRASE = 'blueberry pancakes';

export const folders: Folder[] = [
  { name: 'All notes', color: '#335cff' },
  { name: 'Inbox', color: '#6d9e63' },
  { name: 'Ideas', color: '#d39a3a' },
];
