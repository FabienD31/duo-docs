import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { DocList } from '@/components/DocRow';
import { Icon } from '@/components/Icon';
import { Choices, inputStyle, Screen, T } from '@/components/ui';
import { childFolders, familyKind, search, type Filters } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

export default function Search() {
  const { docs, families, owners, ownerName } = useStore();
  const [f, setF] = useState<Filters>({ text: '', owner: null, validity: null, root: null });
  const set = (o: Partial<Filters>) => setF((x) => ({ ...x, ...o }));
  const now = new Date();
  const found = search(docs, f, ownerName, now);
  return (
    <Screen inTabs>
      <View style={{ justifyContent: 'center' }}>
        <TextInput
          value={f.text}
          onChangeText={(text) => set({ text })}
          accessibilityLabel="Rechercher un document"
          placeholder="Permis, Tesla, assurance…"
          placeholderTextColor={C.muted}
          keyboardAppearance="dark"
          autoCorrect={false}
          clearButtonMode="while-editing"
          style={[inputStyle, { minHeight: 50, paddingLeft: 48 }]}
        />
        <View pointerEvents="none" style={{ position: 'absolute', left: 14 }}><Icon name="search" color={C.muted} /></View>
      </View>
      <Choices<Filters['owner']>
        label="Personne"
        options={[{ value: null, label: 'Tous' }, { value: 'p1', label: owners.p1 }, { value: 'p2', label: owners.p2 }, { value: 'commun', label: owners.commun, icon: 'users' }]}
        isOn={(v) => f.owner === v}
        onPick={(owner) => set({ owner })}
      />
      <Choices<string | null>
        label="Famille"
        options={[
          { value: null, label: 'Tout' },
          ...childFolders(families, docs, '', now).map((x) => {
            const kind = familyKind(x.path);
            return { value: x.path, label: x.name, icon: kind === 'folder' ? undefined : kind };
          }),
        ]}
        isOn={(v) => f.root === v}
        onPick={(root) => set({ root })}
      />
      <Choices<'soon' | 'expired'>
        label="Validité"
        both
        options={[{ value: 'soon', label: 'À renouveler', icon: 'bell' }, { value: 'expired', label: 'Expirés', icon: 'close' }]}
        isOn={(v) => f.validity === v}
        onPick={(v) => set({ validity: f.validity === v ? null : v })}
      />
      <T kind="heading">{found.length === 0 ? 'Aucun document trouvé' : `${found.length} document${found.length > 1 ? 's' : ''}`}</T>
      <DocList docs={found} />
    </Screen>
  );
}
