import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { DocList } from '@/components/DocRow';
import { FamilyInput } from '@/components/FamilyTree';
import { Icon } from '@/components/Icon';
import { Badge, Header, IconButton, raised, Screen, T } from '@/components/ui';
import { useBackButton } from '@/lib/device';
import { childFolders, familyKind, familyName, SEP } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C, F } from '@/lib/theme';

export default function Families() {
  const { docs, families, addFamily, removeFamily } = useStore();
  const { path = '' } = useLocalSearchParams<{ path?: string }>();
  /** Famille où l'on crée une sous-famille, tant que l'on y reste. */
  const [adding, setAdding] = useState<string | null>(null);
  const folders = childFolders(families, docs, path, new Date());
  const here = docs.filter((d) => d.family === path);
  const shownPath = path.replaceAll(SEP, ' › ');

  const open = (p: string) => router.setParams({ path: p });
  const up = () => open(path.split(SEP).slice(0, -1).join(SEP));
  useBackButton(useIsFocused() && path ? up : null);
  const empty = folders.length === 0 && here.length === 0;
  const remove = () =>
    Alert.alert(`Supprimer « ${familyName(path)} » ?`, 'Cette famille est vide.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => { removeFamily(path); up(); } },
    ]);

  return (
    <Screen inTabs>
      <Header
        title={path ? familyName(path) : 'Familles'}
        onBack={path ? up : undefined}
        right={
          <>
            {path !== '' && empty && <IconButton icon="trash" label="Supprimer cette famille" tone="danger" onPress={remove} />}
            <IconButton icon="folderPlus" label={path ? 'Nouvelle sous-famille' : 'Nouvelle famille'} onPress={() => setAdding(path)} />
            <IconButton icon="filePlus" label="Ajouter un document ici" tone="main" onPress={() => router.push({ pathname: '/scan', params: path ? { family: path } : {} })} />
          </>
        }
      />
      {path.includes(SEP) && <T kind="small" color={C.muted}>{shownPath}</T>}
      {adding === path && (
        <FamilyInput
          label={path ? `Dans ${shownPath}` : 'Famille principale'}
          onCancel={() => setAdding(null)}
          onCreate={(name) => { addFamily(path ? path + SEP + name : name); setAdding(null); }}
        />
      )}
      {folders.length > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
          {folders.map((f) => (
            <Pressable
              key={f.path}
              accessibilityRole="button"
              accessibilityLabel={`${f.name}, ${f.count} document${f.count > 1 ? 's' : ''}${f.alerts ? `, ${f.alerts} à renouveler` : ''}`}
              onPress={() => open(f.path)}
              style={({ pressed }) => [{ width: '48.3%', height: 114, padding: 13, borderRadius: 20, justifyContent: 'space-between' }, raised('soft', pressed)]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Badge icon={familyKind(f.path)} size={50} />
                {f.alerts > 0 && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 9, backgroundColor: C.warnBg }}>
                    <Icon name="bell" size={16} weight={2.4} color={C.warn} />
                    <T kind="label" color={C.warn} style={{ fontFamily: F.heavy }}>{f.alerts}</T>
                  </View>
                )}
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                <T kind="heading" numberOfLines={1} style={{ flex: 1 }}>{f.name}</T>
                <T kind="strong" color={C.muted}>{f.count}</T>
              </View>
            </Pressable>
          ))}
        </View>
      )}
      <DocList docs={here} />
      {empty && <T color={C.muted}>Aucun document ici pour l'instant.</T>}
    </Screen>
  );
}
