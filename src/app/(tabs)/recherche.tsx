import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { DocRow } from '@/components/DocRow';
import { Chips, inputStyle, Screen, T } from '@/components/ui';
import { childFolders, search, type Filters } from '@/lib/logic';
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
      <T kind="title">Recherche</T>
      <TextInput
        value={f.text}
        onChangeText={(text) => set({ text })}
        accessibilityLabel="Rechercher un document"
        placeholder="Permis, Tesla, assurance…"
        placeholderTextColor={C.muted}
        autoCorrect={false}
        clearButtonMode="while-editing"
        style={[inputStyle, { borderWidth: 0, backgroundColor: C.field }]}
      />
      <Chips
        label="Personne"
        options={[{ value: null, label: 'Tous' }, { value: 'p1', label: owners.p1 }, { value: 'p2', label: owners.p2 }, { value: 'commun', label: owners.commun }]}
        isOn={(v) => f.owner === v}
        onPick={(owner) => set({ owner: owner as Filters['owner'] })}
      />
      <Chips
        label="Validité"
        options={[{ value: null, label: 'Toutes' }, { value: 'soon', label: 'À renouveler' }, { value: 'expired', label: 'Expirés' }]}
        isOn={(v) => f.validity === v}
        onPick={(validity) => set({ validity: validity as Filters['validity'] })}
      />
      <Chips
        label="Famille"
        options={[{ value: null as string | null, label: 'Toutes' }, ...childFolders(families, docs, '', now).map((x) => ({ value: x.path, label: x.name }))]}
        isOn={(v) => f.root === v}
        onPick={(root) => set({ root })}
      />
      <View>
        <T kind="heading">{found.length === 0 ? 'Aucun document trouvé' : `${found.length} document${found.length > 1 ? 's' : ''}`}</T>
        {found.map((d) => <DocRow key={d.id} doc={d} />)}
      </View>
    </Screen>
  );
}
