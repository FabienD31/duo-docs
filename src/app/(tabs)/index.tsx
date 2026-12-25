import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { DocList } from '@/components/DocRow';
import { useOpenControl } from '@/components/Gate';
import { Icon } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { Badge, Button, IconButton, raised, Screen, T, Tile } from '@/components/ui';
import { byExpiry, childFolders, daysLeft, familyKind, SOON_DAYS } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C, F, TINTS } from '@/lib/theme';

/** Ce qui tient sur un petit iPhone sans défiler ; le reste est dans Échéances. */
const SHOWN = 4;

export default function Home() {
  const { docs, families } = useStore();
  const openControl = useOpenControl();
  const now = new Date();
  const soon = byExpiry(docs).filter((d) => daysLeft(d.expiresOn!, now) <= SOON_DAYS);
  return (
    <Screen inTabs>
      <View style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Logo />
        <T kind="title" style={{ flex: 1 }}>Duo Docs</T>
        <IconButton icon="sliders" label="Réglages" onPress={() => router.push('/reglages')} />
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Contrôle routier" onPress={openControl} style={({ pressed }) => [{ height: 118, borderRadius: 22, overflow: 'hidden', paddingVertical: 13, paddingHorizontal: 16, justifyContent: 'space-between' }, raised('main', pressed), { backgroundColor: C.hero, borderColor: C.hero }]}>
        {([['assurance', 12, 0, -10], ['permis', -6, 42, -14]] as const).map(([type, angle, top, right]) => (
          <View key={type} style={{ position: 'absolute', top, right, width: 124, height: 80, borderRadius: 9, padding: 13, gap: 9, backgroundColor: TINTS[type], transform: [{ rotate: `${angle}deg` }] }}>
            <View style={{ width: '50%', height: 6, backgroundColor: C.black, opacity: 0.8 }} />
            <View style={{ width: '90%', height: 5, backgroundColor: C.black, opacity: 0.4 }} />
            <View style={{ width: '70%', height: 5, backgroundColor: C.black, opacity: 0.4 }} />
          </View>
        ))}
        <Badge icon="steering" color={C.onAccent} background={C.accent} size={42} />
        <T kind="heading" style={{ fontSize: 20, lineHeight: 22 }}>Contrôle{'\n'}routier</T>
      </Pressable>
      <View style={{ flexDirection: 'row', gap: 9 }}>
        {childFolders(families, docs, '', now).slice(0, 4).map((f) => (
          <Tile key={f.path} icon={familyKind(f.path)} label={f.name} tint={C.brand} onPress={() => router.navigate({ pathname: '/familles', params: { path: f.path } })}>
            {f.alerts > 0 && (
              <View style={{ position: 'absolute', top: -7, right: -5, minWidth: 24, height: 24, paddingHorizontal: 6, borderRadius: 12, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' }}>
                <T kind="label" color={C.onAccent} style={{ fontFamily: F.heavy }}>{f.alerts}</T>
              </View>
            )}
          </Tile>
        ))}
      </View>
      {docs.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingVertical: 16 }}>
          <T style={{ textAlign: 'center' }}>Aucun document pour l'instant. Commencez par votre permis ou la carte grise.</T>
          <Button label="Scanner un document" icon="scan" onPress={() => router.push('/scan')} />
        </View>
      ) : (
        <>
          <View style={{ minHeight: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <T kind="heading">À renouveler</T>
            <Pressable accessibilityRole="button" accessibilityLabel="Voir toutes les échéances" hitSlop={4} onPress={() => router.navigate('/echeances')} style={{ height: 38, paddingHorizontal: 12, borderRadius: 12, backgroundColor: C.soft, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <T kind="strong" color={C.onSoft}>{soon.length}</T>
              <Icon name="right" size={18} weight={2.6} color={C.onSoft} />
            </Pressable>
          </View>
          <DocList docs={soon.slice(0, SHOWN)} />
          {soon.length === 0 && <T color={C.muted}>Rien à renouveler dans les {SOON_DAYS} prochains jours.</T>}
        </>
      )}
    </Screen>
  );
}
