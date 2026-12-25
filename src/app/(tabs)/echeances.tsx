import { View } from 'react-native';

import { DocList } from '@/components/DocRow';
import { Icon, type IconName } from '@/components/Icon';
import { Header, Screen, T } from '@/components/ui';
import { byExpiry, SOON_DAYS, validity, type Validity } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

const GROUPS: { key: Validity; label: string; color: string; icon: IconName }[] = [
  { key: 'expired', label: 'Expirés', color: C.bad, icon: 'close' },
  { key: 'soon', label: `Dans les ${SOON_DAYS} jours`, color: C.warn, icon: 'bell' },
  { key: 'ok', label: 'Plus tard', color: C.ink, icon: 'calendar' },
];

export default function Deadlines() {
  const docs = byExpiry(useStore().docs);
  const now = new Date();
  return (
    <Screen inTabs>
      <Header title="Échéances" />
      {docs.length === 0 && <T color={C.muted}>Aucun document avec une date d'expiration.</T>}
      {GROUPS.map((g) => {
        const list = docs.filter((d) => validity(d, now) === g.key);
        return list.length > 0 && (
          <View key={g.key} style={{ gap: 8, paddingBottom: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name={g.icon} size={22} weight={2.4} color={g.color} />
              <T kind="heading" color={g.color}>{g.label}</T>
            </View>
            <DocList docs={list} />
          </View>
        );
      })}
    </Screen>
  );
}
