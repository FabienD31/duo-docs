import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { FamilyTree } from '@/components/FamilyTree';
import { Button, Header, Screen, T } from '@/components/ui';
import { familyName } from '@/lib/logic';
import { useStore } from '@/lib/store';

export default function Move() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { docs, update } = useStore();
  const doc = docs.find((d) => d.id === id);
  const [target, setTarget] = useState(doc?.family ?? '');
  if (!doc) {
    return (
      <Screen>
        <Header title="Déplacer" onBack={() => router.back()} />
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
    <Screen footer={<Button label={`${same ? 'Déjà' : 'Déplacer'} dans ${familyName(target)}`} icon="move" disabled={same} onPress={move} />}>
      <Header title="Déplacer" onBack={() => router.back()} />
      <FamilyTree value={target} onChange={setTarget} />
    </Screen>
  );
}
