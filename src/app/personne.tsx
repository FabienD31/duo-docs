import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Switch, TextInput, View } from 'react-native';

import { DocList } from '@/components/DocRow';
import { Badge, Button, Header, IconButton, inputStyle, Screen, T } from '@/components/ui';
import { cleanName, isNameTaken } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

/** Ajoute une personne, ou modifie celle de `id`. */
export default function PersonScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { docs, people, savePerson, removePerson } = useStore();
  const person = people.find((p) => p.id === id);
  const [name, setName] = useState(person?.name ?? '');
  const [drives, setDrives] = useState(person?.drives ?? false);
  const own = docs.filter((d) => person && d.owner === person.id);
  const taken = isNameTaken(people, name, id);

  const save = () => {
    savePerson({ id: person?.id, name: cleanName(name), drives });
    router.back();
  };
  const confirmRemove = () => {
    if (!person) return;
    const kept = own.length ? `Ses documents (${own.length}) sont gardés et passent en commun.` : undefined;
    Alert.alert(`Retirer ${person.name} ?`, kept, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Retirer', style: 'destructive', onPress: () => { removePerson(person.id); router.back(); } },
    ]);
  };

  return (
    <Screen footer={<Button label={taken ? 'Prénom déjà pris' : person ? 'Enregistrer' : 'Ajouter'} icon="check" disabled={taken || !cleanName(name)} onPress={save} />}>
      <Header
        title={person?.name ?? 'Nouvelle personne'}
        onBack={() => router.back()}
        right={person && people.length > 1 && <IconButton icon="trash" label="Retirer cette personne" tone="danger" onPress={confirmRemove} />}
      />
      <View style={{ gap: 4 }}>
        <T kind="label" color={C.muted}>Prénom</T>
        <TextInput value={name} onChangeText={setName} autoFocus={!person} autoCapitalize="words" autoCorrect={false} keyboardAppearance="dark" accessibilityLabel="Prénom" style={inputStyle} />
      </View>
      <View style={{ minHeight: 66, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.card, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Badge icon="steering" />
        <View style={{ flex: 1 }}>
          <T kind="strong">Conduit</T>
          <T kind="small" color={C.muted}>Visible dans le contrôle routier</T>
        </View>
        <Switch accessibilityLabel="Conduit" value={drives} onValueChange={setDrives} trackColor={{ true: C.edge }} />
      </View>
      {own.length > 0 && <T kind="heading">Ses documents</T>}
      <DocList docs={own} />
    </Screen>
  );
}
