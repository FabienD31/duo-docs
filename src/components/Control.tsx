import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { authenticate, useLockName } from '@/lib/auth';
import { pageUris } from '@/lib/files';
import { controlDocs, DOC_TYPES, familyName, vehicles, type Owner } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C, TYPE_ICONS } from '@/lib/theme';

import { Icon, type IconName } from './Icon';
import { Pages } from './Pages';
import { Badge, Choices, GUTTER, IconButton, Screen, StatusBadge, T, Tile, type Option } from './ui';

function Pick<V extends string>({ icon, ...props }: { icon: IconName; label: string; options: Option<V>[]; value: V | null; onPick: (v: V) => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
      <Icon name={icon} size={28} color={C.white} />
      <View style={{ flex: 1 }}>
        <Choices label={props.label} options={props.options} isOn={(v) => v === props.value} onPick={props.onPick} on="accent" off="glass" />
      </View>
    </View>
  );
}

/** Recouvre toute l'app. On n'en sort qu'avec Touch ID, Face ID ou le code de l'iPhone. */
export function Control({ onExit }: { onExit: () => void }) {
  const { docs, owners, settings, setSetting } = useStore();
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const lock = useLockName();
  const cars = vehicles(docs);
  const car = cars.includes(settings.vehicle) ? settings.vehicle : (cars[0] ?? null);
  const driver: Owner = settings.driver === 'p2' ? 'p2' : 'p1';
  const [picked, setPicked] = useState<string | null>(null);
  const papers = controlDocs(docs, car, driver);
  const doc = papers.find((d) => d.type === picked) ?? papers[0];

  const exit = async () => {
    if (await authenticate('Quitter le contrôle routier')) onExit();
  };

  // Le document prend toute la hauteur laissée par les commandes, pour tenir sans défiler.
  const controls = 48 + 44 + 42 + 76 + 22 + 5 * 10 + (cars.length > 1 ? 54 : 0);
  const height = Math.max(200, window.height - insets.top - insets.bottom - controls);

  return (
    <Screen background={C.hero}>
      <View style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Badge icon="steering" color={C.onAccent} background={C.accent} size={46} />
        <T kind="title" style={{ flex: 1, fontSize: 23 }} numberOfLines={1}>Contrôle routier</T>
        <IconButton icon="lock" label={`Quitter avec ${lock}`} tone="glass" onPress={exit} />
      </View>
      {cars.length > 1 && (
        <Pick icon="car" label="Véhicule" value={car} onPick={(v) => setSetting('vehicle', v)} options={cars.map((c) => ({ value: c, label: familyName(c) }))} />
      )}
      <Pick icon="user" label="Conducteur" value={driver} onPick={(v) => setSetting('driver', v)} options={[{ value: 'p1', label: owners.p1 }, { value: 'p2', label: owners.p2 }]} />
      {doc ? (
        <>
          <Pages key={doc.id} uris={pageUris(doc)} width={window.width - GUTTER * 2} height={height} background={C.shade} />
          <StatusBadge doc={doc} long />
          <View style={{ flexDirection: 'row', gap: 9 }}>
            {papers.map((d) => (
              <Tile key={d.type} icon={TYPE_ICONS[d.type]} label={DOC_TYPES[d.type].short} selected={d === doc} tone={d === doc ? 'accent' : 'glass'} height={74} onPress={() => setPicked(d.type)} />
            ))}
          </View>
        </>
      ) : (
        <T>Aucun papier à montrer. Scannez d'abord votre permis et les papiers du véhicule.</T>
      )}
    </Screen>
  );
}
