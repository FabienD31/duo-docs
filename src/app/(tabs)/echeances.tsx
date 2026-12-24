import { View } from 'react-native';

import { DocRow } from '@/components/DocRow';
import { Screen, T } from '@/components/ui';
import { byExpiry, SOON_DAYS, validity, type Validity } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C, STATUS_COLOR } from '@/lib/theme';

const GROUPS: { key: Validity; label: string; color: string }[] = [
  { key: 'expired', label: 'Expirés', color: STATUS_COLOR.expired },
  { key: 'soon', label: `Dans les ${SOON_DAYS} jours`, color: STATUS_COLOR.soon },
  { key: 'ok', label: 'Plus tard', color: C.ink },
];

export default function Deadlines() {
  const docs = byExpiry(useStore().docs);
  const now = new Date();
  return (
    <Screen inTabs>
      <T kind="title">Échéances</T>
      {docs.length === 0 && <T color={C.muted}>Aucun document avec une date d'expiration.</T>}
      {GROUPS.map((g) => {
        const list = docs.filter((d) => validity(d, now) === g.key);
        return list.length > 0 && (
          <View key={g.key}>
            <T kind="heading" color={g.color}>{g.label}</T>
            {list.map((d) => <DocRow key={d.id} doc={d} />)}
          </View>
        );
      })}
    </Screen>
  );
}
