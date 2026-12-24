// Règles métier pures (sans dépendance native), testées par tests/logic.test.ts.

export type DocType =
  | 'permis'
  | 'identite'
  | 'passeport'
  | 'carte_grise'
  | 'assurance'
  | 'controle_technique'
  | 'mutuelle'
  | 'autre';

/** Identifiant d'une personne, ou « commun » pour un document de toute la famille. */
export type Owner = string;
export const SHARED: Owner = 'commun';

/** `drives` : proposée comme conducteur dans le contrôle routier. */
export type Person = { id: string; name: string; drives: boolean };

export type Doc = {
  id: string;
  type: DocType;
  name: string;
  family: string;
  owner: Owner;
  /** Date d'expiration AAAA-MM-JJ, ou null si le document n'expire pas. */
  expiresOn: string | null;
  /** Nombre de jours avant l'expiration où prévenir. */
  reminders: number[];
  pages: number;
  createdAt: string;
};

export const SEP = ' > ';
export const SOON_DAYS = 60;
export const REMINDER_CHOICES = [60, 30, 7];
/** iOS garde au plus 64 notifications locales programmées par app. */
export const MAX_NOTIFICATIONS = 60;

export const DOC_TYPES: Record<DocType, { label: string; short: string; family: string }> = {
  permis: { label: 'Permis de conduire', short: 'Permis', family: 'Identité' },
  identite: { label: "Carte d'identité", short: 'Identité', family: 'Identité' },
  passeport: { label: 'Passeport', short: 'Passeport', family: 'Identité' },
  carte_grise: { label: 'Carte grise', short: 'Grise', family: 'Voiture' },
  assurance: { label: 'Assurance auto', short: 'Assurance', family: 'Voiture' },
  controle_technique: { label: 'Contrôle technique', short: 'Contrôle', family: 'Voiture' },
  mutuelle: { label: 'Carte de mutuelle', short: 'Mutuelle', family: 'Santé' },
  autre: { label: 'Autre', short: 'Autre', family: 'Maison' },
};

/** Type proposé pour un document ajouté depuis une famille. */
export const typeForFamily = (path: string): DocType =>
  (Object.keys(DOC_TYPES) as DocType[]).find((t) => t !== 'permis' && DOC_TYPES[t].family === path.split(' > ')[0]) ?? 'autre';

const VEHICLE_TYPES: DocType[] = ['carte_grise', 'assurance', 'controle_technique'];
const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

const pad = (n: number) => String(n).padStart(2, '0');

/** Date locale au format AAAA-MM-JJ. */
export const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Minuit local, pour éviter le décalage d'un jour d'une lecture en UTC. */
export function fromIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d === 1 ? '1er' : d} ${MONTHS[m - 1]} ${y}`;
}

/** Jours calendaires entre aujourd'hui et l'expiration, insensible au changement d'heure. */
export function daysLeft(iso: string, now: Date): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
}

export type Validity = 'expired' | 'soon' | 'ok' | 'none';

export function validity(doc: Pick<Doc, 'expiresOn'>, now: Date): Validity {
  if (!doc.expiresOn) return 'none';
  const n = daysLeft(doc.expiresOn, now);
  return n < 0 ? 'expired' : n <= SOON_DAYS ? 'soon' : 'ok';
}

export function shortStatus(doc: Pick<Doc, 'expiresOn'>, now: Date): string {
  if (!doc.expiresOn) return 'Sans fin';
  const n = daysLeft(doc.expiresOn, now);
  if (n < 0) return 'Expiré';
  if (n === 0) return "Aujourd'hui";
  if (n <= 180) return `${n} j`;
  return doc.expiresOn.slice(0, 4);
}

export function longStatus(doc: Pick<Doc, 'expiresOn'>, now: Date): string {
  if (!doc.expiresOn) return "Pas de date d'expiration";
  return daysLeft(doc.expiresOn, now) < 0
    ? `Expiré depuis le ${formatDate(doc.expiresOn)}`
    : `Valide jusqu'au ${formatDate(doc.expiresOn)}`;
}

/** « voiture>Tesla >  Model Y » devient « voiture > Tesla > Model Y ». */
export const normalizeFamily = (text: string) =>
  text
    .split('>')
    .map((s) => s.trim().replace(/\s+/g, ' '))
    .filter(Boolean)
    .join(SEP);

export const familyName = (path: string) => path.split(SEP).at(-1) ?? path;

const isInside = (path: string, parent: string) => parent === '' || path === parent || path.startsWith(parent + SEP);

export type Folder = { path: string; name: string; count: number; alerts: number };

/** Sous-familles directes de `parent` ('' pour la racine), documents des niveaux inférieurs compris. */
export function childFolders(families: string[], docs: Doc[], parent: string, now: Date): Folder[] {
  const depth = parent ? parent.split(SEP).length : 0;
  const paths = new Set<string>();
  for (const f of [...families, ...docs.map((d) => d.family)]) {
    if (isInside(f, parent) && f !== parent) paths.add(f.split(SEP).slice(0, depth + 1).join(SEP));
  }
  return [...paths]
    .sort((a, b) => a.localeCompare(b, 'fr'))
    .map((path) => {
      const inside = docs.filter((d) => isInside(d.family, path));
      return {
        path,
        name: familyName(path),
        count: inside.length,
        alerts: inside.filter((d) => ['expired', 'soon'].includes(validity(d, now))).length,
      };
    });
}

/** Toutes les familles, niveaux intermédiaires compris. */
export function allFamilies(families: string[], docs: Doc[]): string[] {
  const out = new Set<string>();
  for (const f of [...families, ...docs.map((d) => d.family)]) {
    const parts = f.split(SEP);
    parts.forEach((_, i) => out.add(parts.slice(0, i + 1).join(SEP)));
  }
  return [...out].sort((a, b) => a.localeCompare(b, 'fr'));
}

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ');

/** Reprend l'orthographe des familles existantes : « voiture > TESLA » devient « Voiture > Tesla ». */
export function matchFamily(existing: string[], path: string): string {
  return path.split(SEP).reduce((parent, name) => {
    const full = parent ? parent + SEP + name : name;
    return existing.find((f) => fold(f) === fold(full)) ?? full;
  }, '');
}

export const cleanName = (name: string) => name.trim().replace(/\s+/g, ' ');

/** Prénom déjà porté par une autre personne, ou réservé aux filtres de l'app. */
export const isNameTaken = (people: Person[], name: string, id?: string) =>
  ['commun', 'tous', ...people.filter((p) => p.id !== id).map((p) => fold(p.name))].includes(fold(cleanName(name)));

export type FamilyKind = 'car' | 'idCard' | 'home' | 'heart' | 'folder';

const FAMILY_WORDS: [FamilyKind, RegExp][] = [
  ['car', /voiture|vehicule|auto|moto/], ['idCard', /identite|papiers/], ['home', /maison|logement|appartement|habitation/], ['heart', /sante|mutuelle|medical/],
];

/** Icône d'une famille d'après son nom, sinon d'après celui de sa famille principale. */
export function familyKind(path: string): FamilyKind {
  for (const name of [familyName(path), path.split(SEP)[0]]) {
    const found = FAMILY_WORDS.find(([, words]) => words.test(fold(name)));
    if (found) return found[0];
  }
  return 'folder';
}

export type TreeRow = { path: string; name: string; depth: number; hasChildren: boolean };

/** Lignes visibles de l'arborescence, sous-familles des familles ouvertes comprises. */
export function treeRows(paths: string[], open: ReadonlySet<string>, parent = '', depth = 0): TreeRow[] {
  return paths
    .filter((p) => p.split(SEP).slice(0, -1).join(SEP) === parent)
    .sort((a, b) => a.localeCompare(b, 'fr'))
    .flatMap((path) => {
      const row = { path, name: familyName(path), depth, hasChildren: paths.some((p) => p.startsWith(path + SEP)) };
      return open.has(path) ? [row, ...treeRows(paths, open, path, depth + 1)] : [row];
    });
}

/** Familles qui contiennent `path`, de la plus large à la plus proche. */
export const ancestors = (path: string) =>
  path.split(SEP).slice(0, -1).map((_, i, parts) => parts.slice(0, i + 1).join(SEP));

export type Filters = { text: string; owner: Owner | null; validity: 'soon' | 'expired' | null; root: string | null };

export function search(docs: Doc[], filters: Filters, ownerName: (o: Owner) => string, now: Date): Doc[] {
  const words = fold(filters.text).split(/\s+/).filter(Boolean);
  return docs.filter((d) => {
    const hay = fold([d.name, DOC_TYPES[d.type].label, d.family, ownerName(d.owner)].join(' '));
    return (
      (!filters.owner || d.owner === filters.owner) &&
      (!filters.validity || validity(d, now) === filters.validity) &&
      (!filters.root || isInside(d.family, filters.root)) &&
      words.every((w) => hay.includes(w))
    );
  });
}

export const byExpiry = (docs: Doc[]) =>
  docs.filter((d) => d.expiresOn).sort((a, b) => a.expiresOn!.localeCompare(b.expiresOn!));

/** Familles qui contiennent au moins un papier de véhicule. */
export const vehicles = (docs: Doc[]) =>
  [...new Set(docs.filter((d) => VEHICLE_TYPES.includes(d.type)).map((d) => d.family))].sort((a, b) =>
    a.localeCompare(b, 'fr'),
  );

/** Entre deux versions d'un même papier, celle qui expire le plus tard, puis la plus récente. */
function best(docs: Doc[]): Doc | undefined {
  return [...docs].sort(
    (a, b) => (b.expiresOn ?? '9999').localeCompare(a.expiresOn ?? '9999') || b.createdAt.localeCompare(a.createdAt),
  )[0];
}

/** Papiers à présenter : permis du conducteur, puis papiers du véhicule. */
export function controlDocs(docs: Doc[], vehicle: string | null, driver: Owner | null): Doc[] {
  const license = best(docs.filter((d) => d.type === 'permis' && d.owner === driver));
  const papers = VEHICLE_TYPES.map((t) => best(docs.filter((d) => d.type === t && d.family === vehicle)));
  return [license, ...papers].filter((d): d is Doc => !!d);
}

export type Reminder = { docId: string; at: Date; title: string; body: string };

/** Rappels à venir, à 9 h, les plus proches d'abord. */
export function planReminders(docs: Doc[], now: Date): Reminder[] {
  const out: Reminder[] = [];
  for (const d of docs) {
    if (!d.expiresOn) continue;
    for (const days of new Set(d.reminders)) {
      const at = fromIso(d.expiresOn);
      at.setDate(at.getDate() - days);
      at.setHours(9, 0, 0, 0);
      if (at <= now) continue;
      out.push({
        docId: d.id,
        at,
        title: `${d.name} (${familyName(d.family)})`,
        body: `Expire dans ${days} jours, le ${formatDate(d.expiresOn)}.`,
      });
    }
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, MAX_NOTIFICATIONS);
}
