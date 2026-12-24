import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, View } from 'react-native';

import { DocRow } from '@/components/DocRow';
import { useOpenControl } from '@/components/Gate';
import { Button, IconButton, Screen, T } from '@/components/ui';
import { byExpiry, daysLeft, SOON_DAYS } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C, TINTS } from '@/lib/theme';

export default function Home() {
  const { docs } = useStore();
  const openControl = useOpenControl();
  const now = new Date();
  const soon = byExpiry(docs).filter((d) => daysLeft(d.expiresOn!, now) <= SOON_DAYS);
  return (
    <Screen inTabs>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T kind="title">Duo Docs</T>
        <IconButton icon="slider.horizontal.3" label="Réglages" onPress={() => router.push('/reglages')} />
      </View>
      <Pressable accessibilityRole="button" onPress={openControl} style={{ borderRadius: 22, padding: 20, gap: 6, backgroundColor: C.blue, overflow: 'hidden' }}>
        <View style={{ height: 112, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }} accessible={false}>
          {([['controle_technique', '-9deg'], ['permis', '-2deg'], ['assurance', '7deg']] as const).map(([type, rotate], i) => (
            <View key={type} style={{ width: 136, height: 88, borderRadius: 9, marginHorizontal: -20, padding: 14, gap: 9, zIndex: i === 1 ? 1 : 0, backgroundColor: TINTS[type], transform: [{ rotate }] }}>
              <View style={{ width: '50%', height: 6, backgroundColor: C.ink }} />
              <View style={{ width: '100%', height: 5, backgroundColor: C.ink, opacity: 0.4 }} />
              <View style={{ width: '80%', height: 5, backgroundColor: C.ink, opacity: 0.4 }} />
            </View>
          ))}
        </View>
        <T kind="heading" color={C.white} style={{ fontSize: 26, lineHeight: 32 }}>Contrôle routier</T>
        <T color={C.white}>Montrer permis et papiers du véhicule, le reste de l'app verrouillé</T>
      </Pressable>
      {docs.length === 0 ? (
        <View style={{ alignItems: 'center', gap: 14, paddingVertical: 24 }}>
          <SymbolView name="doc.viewfinder" size={44} tintColor={C.blue} />
          <T style={{ textAlign: 'center' }}>Aucun document pour l'instant. Commencez par votre permis ou la carte grise.</T>
          <Button label="Scanner un document" onPress={() => router.push('/scan')} />
        </View>
      ) : (
        <View>
          <T kind="heading">À renouveler</T>
          {soon.map((d) => <DocRow key={d.id} doc={d} />)}
          {soon.length === 0 && <T color={C.muted} style={{ paddingTop: 8 }}>Rien à renouveler dans les {SOON_DAYS} prochains jours.</T>}
        </View>
      )}
    </Screen>
  );
}
