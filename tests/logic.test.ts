import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  allFamilies, ancestors, childFolders, controlDocs, daysLeft, familyKind, fromIso, isNameTaken, longStatus, matchFamily, normalizeFamily, planReminders, search,
  shortStatus, toIso, treeRows, typeForFamily, validity, vehicles, MAX_NOTIFICATIONS, type Doc,
} from '../src/lib/logic.ts';

const now = new Date(2026, 11, 24, 22, 30);
let n = 0;
const doc = (o: Partial<Doc>): Doc => ({
  id: String(++n), type: 'autre', name: 'Doc', family: 'Maison', owner: 'commun', expiresOn: null, reminders: [30, 7],
  pages: 1, createdAt: '2026-01-01', ...o,
});
const names = (o: string) => ({ p1: 'Alex', p2: 'Camille', commun: 'Commun' })[o]!;
const none = { text: '', owner: null, validity: null, root: null };

test('jours restants, même tard le soir et au changement d’heure', () => {
  assert.equal(daysLeft('2026-12-24', now), 0);
  assert.equal(daysLeft('2026-12-25', now), 1);
  assert.equal(daysLeft('2026-12-23', now), -1);
  assert.equal(daysLeft('2027-03-29', new Date(2027, 2, 27, 23)), 2);
  assert.equal(toIso(fromIso('2027-03-28')), '2027-03-28');
});

test('validité et libellés', () => {
  assert.equal(validity({ expiresOn: '2026-12-24' }, now), 'soon');
  assert.equal(validity({ expiresOn: '2027-02-22' }, now), 'soon');
  assert.equal(validity({ expiresOn: '2027-02-23' }, now), 'ok');
  assert.equal(validity({ expiresOn: null }, now), 'none');
  assert.equal(shortStatus({ expiresOn: '2026-12-25' }, now), '1 j');
  assert.equal(longStatus({ expiresOn: '2026-11-01' }, now), 'Expiré depuis le 1er nov. 2026');
});

test('familles imbriquées', () => {
  assert.equal(normalizeFamily(' Voiture>Tesla  >  Model   Y> '), 'Voiture > Tesla > Model Y');
  const docs = [
    doc({ family: 'Voiture > Tesla > Model Y', expiresOn: '2027-01-02' }),
    doc({ family: 'Voiture > Renault' }),
    doc({ family: 'Voitures anciennes' }),
  ];
  assert.deepEqual(childFolders(['Santé'], docs, '', now).map((f) => [f.name, f.count, f.alerts]),
    [['Santé', 0, 0], ['Voiture', 2, 1], ['Voitures anciennes', 1, 0]]);
  assert.deepEqual(childFolders([], docs, 'Voiture', now).map((f) => f.path), ['Voiture > Renault', 'Voiture > Tesla']);
  assert.ok(allFamilies([], docs).includes('Voiture > Tesla'));
});

test('arborescence : lignes visibles, ancêtres et orthographe existante', () => {
  const Y = 'Voiture > Tesla > Model Y';
  const paths = allFamilies([Y, 'Voitures anciennes', 'Santé'], []);
  const names = (open: string[]) => treeRows(paths, new Set(open)).map((r) => `${r.depth}${r.name}${r.hasChildren ? '+' : ''}`);
  assert.deepEqual(names([]), ['0Santé', '0Voiture+', '0Voitures anciennes']);
  assert.deepEqual(names(ancestors(Y)), ['0Santé', '0Voiture+', '1Tesla+', '2Model Y', '0Voitures anciennes']);
  assert.deepEqual(ancestors('Santé'), []);
  assert.equal(matchFamily(paths, 'voiture > TESLA > Model 3'), 'Voiture > Tesla > Model 3');
  assert.equal(matchFamily(paths, 'sante'), 'Santé');
});

test('icône des familles', () => {
  assert.equal(familyKind('Voiture > Tesla > Model Y'), 'car');
  assert.equal(familyKind('Maison > Garage'), 'home');
  assert.equal(familyKind('Santé'), 'heart');
  assert.equal(familyKind('Animaux'), 'folder');
});

test('type proposé selon la famille', () => {
  assert.equal(typeForFamily('Voiture > Tesla'), 'carte_grise');
  assert.equal(typeForFamily('Identité'), 'identite');
  assert.equal(typeForFamily('Santé'), 'mutuelle');
  assert.equal(typeForFamily('Animaux'), 'autre');
});

test('recherche sans accents et filtres', () => {
  const docs = [
    doc({ name: 'Contrôle technique', type: 'controle_technique', family: 'Voiture > Tesla', expiresOn: '2026-01-01' }),
    doc({ name: "Carte d'identité", type: 'identite', family: 'Identité', owner: 'p2' }),
  ];
  assert.equal(search(docs, { ...none, text: 'controle TESLA' }, names, now).length, 1);
  assert.equal(search(docs, { ...none, text: 'camille identite' }, names, now).length, 1);
  assert.equal(search(docs, { ...none, validity: 'expired' }, names, now)[0], docs[0]);
  assert.equal(search(docs, { ...none, root: 'Identité', owner: 'p1' }, names, now).length, 0);
});

test('contrôle routier : bon conducteur, bon véhicule, version la plus récente', () => {
  const Y = 'Voiture > Tesla > Model Y', C = 'Voiture > Renault > Clio';
  const old = doc({ type: 'controle_technique', family: Y, expiresOn: '2025-01-01' });
  const recent = doc({ type: 'controle_technique', family: Y, expiresOn: '2028-01-01' });
  const docs = [
    doc({ type: 'permis', owner: 'p2' }), doc({ type: 'permis', owner: 'p1' }), old, recent,
    doc({ type: 'carte_grise', family: C }), doc({ type: 'carte_grise', family: Y }),
  ];
  assert.deepEqual(controlDocs(docs, Y, 'p1'), [docs[1], docs[5], recent]);
  assert.deepEqual(vehicles(docs), [C, Y]);
  assert.deepEqual(controlDocs([], null, 'p1'), []);
});

test('prénoms : un seul par personne, sans compter les accents', () => {
  const people = [{ id: 'p1', name: 'Alex', drives: true }, { id: 'x', name: 'Léa', drives: false }];
  assert.ok(isNameTaken(people, ' lea '));
  assert.ok(isNameTaken(people, 'Commun'));
  assert.ok(!isNameTaken(people, 'Lea', 'x'));
  assert.ok(!isNameTaken(people, 'Tom'));
});

test('rappels : à 9 h, futurs seulement, plafonnés', () => {
  const [r, ...rest] = planReminders([doc({ expiresOn: '2027-01-10', reminders: [60, 7] })], now);
  assert.equal(rest.length, 0);
  assert.equal(r.at.getTime(), new Date(2027, 0, 3, 9).getTime());
  const many = Array.from({ length: 50 }, () => doc({ expiresOn: '2030-01-01' }));
  assert.equal(planReminders(many, now).length, MAX_NOTIFICATIONS);
});
