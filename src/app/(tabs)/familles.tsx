import { useState } from 'react';
import { Alert, Pressable, TextInput, View } from 'react-native';

import { DocRow } from '@/components/DocRow';
import { Button, inputStyle, Screen, T } from '@/components/ui';
import { childFolders, familyName, normalizeFamily, SEP } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C, FOLDER_TINTS } from '@/lib/theme';

export default function Families() {
  const { docs, families, addFamily, removeFamily } = useStore();
  const [path, setPath] = useState('');
  const [draft, setDraft] = useState<string | null>(null);
  const folders = childFolders(families, docs, path, new Date());
  const here = docs.filter((d) => d.family === path);
  const parts = path ? path.split(SEP) : [];

  const open = (p: string) => {
    setPath(p);
    setDraft(null);
  };
  const create = () => {
    const name = normalizeFamily(draft ?? '');
    if (name) addFamily(path ? path + SEP + name : name);
    setDraft(null);
  };
  const removable = path !== '' && folders.length === 0 && here.length === 0;
  const remove = () =>
    Alert.alert(`Supprimer « ${familyName(path)} » ?`, 'Cette famille est vide.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => { removeFamily(path); open(parts.slice(0, -1).join(SEP)); } },
    ]);

  return (
    <Screen inTabs>
      <T kind="title">{path ? familyName(path) : 'Familles'}</T>
      {path !== '' && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {['', ...parts.slice(0, -1).map((_, i) => parts.slice(0, i + 1).join(SEP))].map((p) => (
            <Pressable key={p} accessibilityRole="button" onPress={() => open(p)} style={{ minHeight: 44, justifyContent: 'center' }}>
              <T kind="strong" color={C.blue}>{p ? familyName(p) : 'Familles'} ›  </T>
            </Pressable>
          ))}
        </View>
      )}
      {folders.length > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {folders.map((f, i) => (
            <Pressable
              key={f.path}
              accessibilityRole="button"
              onPress={() => open(f.path)}
              style={{ width: '48%', minHeight: 112, padding: 14, borderRadius: 16, justifyContent: 'space-between', gap: 12, backgroundColor: FOLDER_TINTS[i % FOLDER_TINTS.length] }}>
              <T kind="heading">{f.name}</T>
              <T kind="small">{f.count} document{f.count > 1 ? 's' : ''}{f.alerts ? `, ${f.alerts} à renouveler` : ''}</T>
            </Pressable>
          ))}
        </View>
      )}
      {here.length > 0 && <View>{here.map((d) => <DocRow key={d.id} doc={d} />)}</View>}
      {removable && <T color={C.muted}>Aucun document ici pour l'instant.</T>}
      {draft === null ? (
        <Button label={path ? 'Nouvelle sous-famille' : 'Nouvelle famille'} kind="soft" onPress={() => setDraft('')} />
      ) : (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput autoFocus value={draft} onChangeText={setDraft} onSubmitEditing={create} accessibilityLabel="Nom de la famille" placeholder="Nom de la famille" placeholderTextColor={C.muted} style={[inputStyle, { flex: 1 }]} />
          <Button label="Créer" onPress={create} />
        </View>
      )}
      {removable && <Button label="Supprimer cette famille" kind="danger" onPress={remove} />}
    </Screen>
  );
}
