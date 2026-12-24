import { randomUUID } from 'expo-crypto';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import * as db from './db';
import { deleteScan, saveScan } from './files';
import { allFamilies, matchFamily, type Doc, type Owner } from './logic';
import { askPermission, syncReminders } from './reminders';

export type DocFields = Omit<Doc, 'id' | 'pages' | 'createdAt'>;

function useStoreValue() {
  const [docs, setDocs] = useState(db.loadDocs);
  const [families, setFamilies] = useState(db.loadFamilies);
  const [settings, setSettings] = useState<Record<string, string>>(db.loadSettings);

  useEffect(() => {
    syncReminders(docs);
  }, [docs]);

  return useMemo(() => {
    const refresh = () => {
      setDocs(db.loadDocs());
      setFamilies(db.loadFamilies());
    };
    const setSetting = (key: string, value: string) => {
      db.putSetting(key, value);
      setSettings((s) => ({ ...s, [key]: value }));
    };
    const owners: Record<Owner, string> = {
      p1: settings.p1 || 'Moi',
      p2: settings.p2 || 'Ma conjointe',
      commun: 'Commun',
    };
    const remove = (id: string) => {
      db.removeDoc(id);
      deleteScan(id);
      refresh();
    };
    return {
      docs,
      families,
      settings,
      setSetting,
      owners,
      ownerName: (o: Owner) => owners[o],
      async create(fields: DocFields, scans: string[], replaceId?: string) {
        const id = randomUUID();
        await saveScan(id, scans);
        try {
          db.putDoc({ ...fields, id, pages: scans.length, createdAt: new Date().toISOString() });
        } catch (e) {
          deleteScan(id);
          throw e;
        }
        if (fields.expiresOn && fields.reminders.length) await askPermission().catch(() => false);
        if (replaceId) remove(replaceId);
        else refresh();
        return id;
      },
      async update(doc: Doc) {
        db.putDoc(doc);
        if (doc.expiresOn && doc.reminders.length) await askPermission().catch(() => false);
        refresh();
      },
      remove,
      /** Crée la famille si elle n'existe pas déjà, et renvoie son chemin. */
      addFamily(path: string) {
        const known = matchFamily(allFamilies(families, docs), path);
        db.addFamily(known);
        refresh();
        return known;
      },
      removeFamily(path: string) {
        db.removeFamily(path);
        refresh();
      },
    };
  }, [docs, families, settings]);
}

const Store = createContext<ReturnType<typeof useStoreValue> | null>(null);

export const StoreProvider = ({ children }: { children: ReactNode }) => (
  <Store.Provider value={useStoreValue()}>{children}</Store.Provider>
);

export function useStore() {
  const s = useContext(Store);
  if (!s) throw new Error('useStore doit être utilisé dans StoreProvider');
  return s;
}
