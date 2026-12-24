import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { FamilyTree } from '@/components/FamilyTree';
import { BackButton, Button, Screen, T } from '@/components/ui';
import { familyName, SEP } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

export default function Move() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { docs, update } = useStore();
  const doc = docs.find((d) => d.id === id);
  const [target, setTarget] = useState(doc?.family ?? '');
  if (!doc) {
    return (
      <Screen>
        <BackButton onPress={() => router.back()} />
        <T>Ce document n'existe plus.</T>
      </Screen>
    );
  }
  const move = async () => {
    await update({ ...doc, family: target });
    router.back();
  };
  const same = target === doc.family;
  return (
    <Screen>
      <BackButton onPress={() => router.back()} />
      <T kind="title">Déplacer</T>
      <T><T kind="strong">{doc.name}</T>, rangé dans {doc.family.replaceAll(SEP, ' › ')}</T>
      <FamilyTree value={target} onChange={setTarget} />
      <Button label={same ? 'Choisissez une autre famille' : `Déplacer dans ${familyName(target)}`} disabled={same} onPress={move} />
      <T kind="small" color={C.muted}>Seul le rangement change : le PDF et les rappels sont conservés.</T>
    </Screen>
  );
}
