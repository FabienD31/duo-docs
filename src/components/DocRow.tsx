import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { familyName, type Doc } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C, TINTS, TYPE_ICONS } from '@/lib/theme';

import { Badge, raised, StatusBadge, T } from './ui';

export function DocRow({ doc }: { doc: Doc }) {
  const { ownerName } = useStore();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/document/[id]', params: { id: doc.id } })}
      style={({ pressed }) => [{ minHeight: 56, paddingVertical: 5, paddingHorizontal: 10, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }, raised('soft', pressed)]}>
      <Badge icon={TYPE_ICONS[doc.type]} color={C.black} background={TINTS[doc.type]} size={42} />
      <View style={{ flex: 1 }}>
        <T kind="strong" numberOfLines={1}>{doc.name}</T>
        <T kind="small" color={C.muted} numberOfLines={1}>{familyName(doc.family)} · {ownerName(doc.owner)}</T>
      </View>
      <StatusBadge doc={doc} />
    </Pressable>
  );
}

export const DocList = ({ docs }: { docs: Doc[] }) => <View style={{ gap: 8 }}>{docs.map((d) => <DocRow key={d.id} doc={d} />)}</View>;
