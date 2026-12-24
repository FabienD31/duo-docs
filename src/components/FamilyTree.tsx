import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { allFamilies, ancestors, familyName, normalizeFamily, SEP, treeRows } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

import { Button, inputStyle, T } from './ui';

/** Choix d'une famille dans l'arborescence. Une famille créée ici apparaît aussitôt et devient la sélection. */
export function FamilyTree({ value, onChange }: { value: string; onChange: (path: string) => void }) {
  const { docs, families, addFamily } = useStore();
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  /** Famille où créer la nouvelle : '' pour la racine, null quand rien n'est en cours. */
  const [parent, setParent] = useState<string | null>(null);
  const [name, setName] = useState('');

  // La sélection reste toujours visible, même quand elle change en dehors de l'arborescence.
  useEffect(() => setOpen((o) => new Set([...o, ...ancestors(value)])), [value]);

  const toggle = (path: string) =>
    setOpen((o) => {
      const next = new Set(o);
      if (!next.delete(path)) next.add(path);
      return next;
    });
  const start = (where: string) => {
    setParent(where);
    setName('');
  };
  const create = () => {
    const path = normalizeFamily(name);
    if (path) onChange(addFamily(parent ? parent + SEP + path : path));
    setParent(null);
  };

  return (
    <View style={{ gap: 10 }}>
      <T kind="strong">Famille</T>
      <View style={{ borderRadius: 14, borderWidth: 1, borderColor: C.line, overflow: 'hidden' }}>
        {treeRows(allFamilies(families, docs), open).map((r) => {
          const on = r.path === value;
          return (
            <View key={r.path} style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: r.depth * 22, backgroundColor: on ? C.blue : C.white }}>
              {r.hasChildren ? (
                <Pressable accessibilityRole="button" accessibilityLabel={`${open.has(r.path) ? 'Replier' : 'Déplier'} ${r.name}`} onPress={() => toggle(r.path)} style={{ width: 44, height: 48, alignItems: 'center', justifyContent: 'center' }}>
                  <SymbolView name={open.has(r.path) ? 'chevron.down' : 'chevron.right'} size={14} tintColor={on ? C.white : C.muted} />
                </Pressable>
              ) : (
                <View style={{ width: 44 }} />
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => {
                  onChange(r.path);
                  if (r.hasChildren) setOpen((o) => new Set([...o, r.path]));
                }}
                style={{ flex: 1, minHeight: 48, justifyContent: 'center', paddingRight: 12 }}>
                <T kind={on ? 'strong' : 'body'} color={on ? C.white : C.ink}>{r.name}</T>
              </Pressable>
            </View>
          );
        })}
      </View>
      {parent === null ? (
        <View style={{ gap: 8 }}>
          <Button label={`Nouvelle sous-famille dans ${familyName(value)}`} kind="soft" onPress={() => start(value)} />
          <Button label="Nouvelle famille principale" kind="link" onPress={() => start('')} />
        </View>
      ) : (
        <View style={{ gap: 8 }}>
          <T kind="small" color={C.muted}>{parent ? `Dans ${parent.replaceAll(SEP, ' › ')}` : 'Famille principale'}</T>
          <TextInput autoFocus value={name} onChangeText={setName} onSubmitEditing={create} accessibilityLabel="Nom de la nouvelle famille" placeholder="Nom" placeholderTextColor={C.muted} style={inputStyle} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button label="Annuler" kind="soft" onPress={() => setParent(null)} style={{ flex: 1 }} />
            <Button label="Créer" onPress={create} style={{ flex: 1 }} />
          </View>
        </View>
      )}
    </View>
  );
}
