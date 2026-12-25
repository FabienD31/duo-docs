import * as SQLite from 'expo-sqlite';

import { SHARED, type Doc, type Person } from './logic';

const db = SQLite.openDatabaseSync('duodocs.db');
db.execSync(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS documents (
    id TEXT PRIMARY KEY, type TEXT NOT NULL, name TEXT NOT NULL, family TEXT NOT NULL, owner TEXT NOT NULL,
    expiresOn TEXT, reminders TEXT NOT NULL, pages INTEGER NOT NULL, createdAt TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS families (path TEXT PRIMARY KEY);
  CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS people (position INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, name TEXT NOT NULL, drives INTEGER NOT NULL);
`);

const { user_version: version } = db.getFirstSync<{ user_version: number }>('PRAGMA user_version')!;
if (version < 1) {
  for (const path of ['Identité', 'Maison', 'Santé', 'Voiture']) {
    db.runSync('INSERT OR IGNORE INTO families (path) VALUES (?)', path);
  }
}
if (version < 2) {
  // Les deux personnes de la première version étaient dans les réglages. Elles gardent leur identifiant, donc leurs documents.
  for (const [id, fallback] of [['p1', 'Moi'], ['p2', 'Ma conjointe']]) {
    const saved = db.getFirstSync<{ value: string }>('SELECT value FROM settings WHERE key = ?', id)?.value.trim();
    db.runSync('INSERT OR IGNORE INTO people (id, name, drives) VALUES (?, ?, 1)', id, saved || fallback);
  }
  db.execSync('PRAGMA user_version = 2');
}

type Row = Omit<Doc, 'reminders'> & { reminders: string };

export const loadDocs = (): Doc[] =>
  db
    .getAllSync<Row>('SELECT * FROM documents ORDER BY name, createdAt')
    .map((r) => ({ ...r, reminders: JSON.parse(r.reminders) as number[] }));

export function putDoc(d: Doc) {
  db.runSync(
    `INSERT OR REPLACE INTO documents (id, type, name, family, owner, expiresOn, reminders, pages, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    d.id, d.type, d.name, d.family, d.owner, d.expiresOn, JSON.stringify(d.reminders), d.pages, d.createdAt,
  );
  addFamily(d.family);
}

export const removeDoc = (id: string) => void db.runSync('DELETE FROM documents WHERE id = ?', id);
export const loadFamilies = () => db.getAllSync<{ path: string }>('SELECT path FROM families').map((r) => r.path);
export const addFamily = (path: string) => void db.runSync('INSERT OR IGNORE INTO families (path) VALUES (?)', path);
export const removeFamily = (path: string) => void db.runSync('DELETE FROM families WHERE path = ?', path);

export const loadPeople = (): Person[] =>
  db
    .getAllSync<{ id: string; name: string; drives: number }>('SELECT id, name, drives FROM people ORDER BY position')
    .map((p) => ({ ...p, drives: !!p.drives }));

export function putPerson({ id, name, drives }: Person) {
  db.runSync(
    'INSERT INTO people (id, name, drives) VALUES (?, ?, ?) ON CONFLICT (id) DO UPDATE SET name = excluded.name, drives = excluded.drives',
    id, name, drives ? 1 : 0,
  );
}

/** Ses documents sont gardés et passent en commun. */
export function removePerson(id: string) {
  db.withTransactionSync(() => {
    db.runSync('UPDATE documents SET owner = ? WHERE owner = ?', SHARED, id);
    db.runSync('DELETE FROM people WHERE id = ?', id);
  });
}

export const loadSettings = () =>
  Object.fromEntries(
    db.getAllSync<{ key: string; value: string }>('SELECT key, value FROM settings').map((r) => [r.key, r.value]),
  );
export const putSetting = (key: string, value: string) =>
  void db.runSync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', key, value);
