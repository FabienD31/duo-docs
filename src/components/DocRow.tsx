import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { familyName, shortStatus, validity, type Doc } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C, STATUS_COLOR, TINTS } from '@/lib/theme';

import { T } from './ui';

export function DocRow({ doc }: { doc: Doc }) {
  const { ownerName } = useStore();
  const now = new Date();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/document/[id]', params: { id: doc.id } })}
      style={{ minHeight: 68, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 14, borderBottomWidth: 1, borderColor: C.line }}>
      <View style={{ width: 48, height: 34, borderRadius: 5, padding: 7, gap: 4, backgroundColor: TINTS[doc.type] }}>
        <View style={{ width: '60%', height: 4, backgroundColor: C.ink, opacity: 0.7 }} />
        <View style={{ width: '100%', height: 3, backgroundColor: C.ink, opacity: 0.3 }} />
        <View style={{ width: '85%', height: 3, backgroundColor: C.ink, opacity: 0.3 }} />
      </View>
      <View style={{ flex: 1 }}>
        <T kind="strong">{doc.name}</T>
        <T kind="small" color={C.muted}>{familyName(doc.family)} · {ownerName(doc.owner)}</T>
      </View>
      <T kind="strong" color={STATUS_COLOR[validity(doc, now)]} style={{ fontSize: 14 }}>{shortStatus(doc, now)}</T>
    </Pressable>
  );
}
