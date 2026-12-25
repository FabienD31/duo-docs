import { useEffect, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { allFamilies, ancestors, familyKind, normalizeFamily, SEP, treeRows } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

import { Icon } from './Icon';
import { Button, IconButton, inputStyle, T } from './ui';

/** Champ « nom de la famille », avec valider et annuler. */
export function FamilyInput({ label, onCreate, onCancel }: { label: string; onCreate: (path: string) => void; onCancel: () => void }) {
  const [name, setName] = useState('');
  const submit = () => {
    const path = normalizeFamily(name);
    if (path) onCreate(path);
    else onCancel();
  };
  return (
    <View style={{ gap: 5 }}>
      <T kind="label" color={C.muted} numberOfLines={1}>{label}</T>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput autoFocus value={name} onChangeText={setName} onSubmitEditing={submit} keyboardAppearance="dark" accessibilityLabel="Nom de la nouvelle famille" placeholder="Nom" placeholderTextColor={C.muted} style={[inputStyle, { flex: 1, minWidth: 0 }]} />
        <IconButton icon="check" label="Créer" tone="main" onPress={submit} />
        <IconButton icon="close" label="Annuler" onPress={onCancel} />
      </View>
    </View>
  );
}

/** Choix d'une famille dans l'arborescence. Une famille créée ici apparaît aussitôt et devient la sélection. */
export function FamilyTree({ value, onChange }: { value: string; onChange: (path: string) => void }) {
  const { docs, families, addFamily } = useStore();
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  /** Famille où créer la nouvelle : '' pour la racine, null quand rien n'est en cours. */
  const [parent, setParent] = useState<string | null>(null);

  // La sélection reste toujours visible, même quand elle change en dehors de l'arborescence.
  useEffect(() => setOpen((o) => new Set([...o, ...ancestors(value)])), [value]);

  const toggle = (path: string) =>
    setOpen((o) => {
      const next = new Set(o);
      if (!next.delete(path)) next.add(path);
      return next;
    });
  const create = (path: string) => {
    onChange(addFamily(parent ? parent + SEP + path : path));
    setParent(null);
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={{ padding: 5, borderRadius: 18, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.card }}>
        {treeRows(allFamilies(families, docs), open).map((r) => {
          const on = r.path === value;
          const color = on ? C.onBrand : C.ink;
          const opened = open.has(r.path);
          return (
            <View key={r.path} style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: r.depth * 20, borderRadius: 13, backgroundColor: on ? C.brand : 'transparent' }}>
              {r.hasChildren ? (
                <Pressable accessibilityRole="button" accessibilityLabel={`${opened ? 'Replier' : 'Déplier'} ${r.name}`} onPress={() => toggle(r.path)} style={{ width: 40, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={opened ? 'down' : 'right'} size={18} weight={2.8} color={color} />
                </Pressable>
              ) : (
                <View style={{ width: 40 }} />
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={r.name}
                accessibilityState={{ selected: on }}
                onPress={() => {
                  onChange(r.path);
                  if (r.hasChildren) setOpen((o) => new Set([...o, r.path]));
                }}
                style={{ flex: 1, height: 44, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Icon name={familyKind(r.path)} color={color} />
                <T kind="strong" color={color} numberOfLines={1} style={{ flex: 1 }}>{r.name}</T>
              </Pressable>
              {on && (
                <Pressable accessibilityRole="button" accessibilityLabel={`Nouvelle sous-famille dans ${r.name}`} hitSlop={4} onPress={() => setParent(r.path)} style={{ width: 44, height: 36, marginRight: 4, borderRadius: 11, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="folderPlus" size={24} weight={2.2} color={C.onAccent} />
                </Pressable>
              )}
            </View>
          );
        })}
      </View>
      {parent === null ? (
        <Button label="Famille principale" icon="folderPlus" tone="soft" onPress={() => setParent('')} style={{ minHeight: 46 }} />
      ) : (
        <FamilyInput key={parent} label={parent ? `Dans ${parent.replaceAll(SEP, ' › ')}` : 'Famille principale'} onCreate={create} onCancel={() => setParent(null)} />
      )}
    </View>
  );
}
