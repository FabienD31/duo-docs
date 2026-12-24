import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { authenticate } from '@/lib/auth';
import { pageUris } from '@/lib/files';
import { controlDocs, DOC_TYPES, familyName, longStatus, validity, vehicles, type Owner } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C, STATUS_COLOR } from '@/lib/theme';

import { Pages } from './Pages';
import { Button, Screen, T } from './ui';

function Pick<V extends string>({ label, options, value, onPick }: { label: string; options: { value: V; label: string }[]; value: V | null; onPick: (v: V) => void }) {
  return (
    <View style={{ gap: 6 }}>
      <T kind="small" color={C.white}>{label}</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Pressable
              key={o.value}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => onPick(o.value)}
              style={{ flexGrow: 1, flexBasis: '40%', minHeight: 48, padding: 10, borderRadius: 12, justifyContent: 'center', backgroundColor: on ? C.white : C.deep }}>
              <T kind="strong" color={on ? C.blue : C.white}>{o.label}</T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Recouvre toute l'app. On n'en sort qu'avec Face ID ou le code de l'iPhone. */
export function Control({ onExit }: { onExit: () => void }) {
  const { docs, owners, settings, setSetting } = useStore();
  const cars = vehicles(docs);
  const car = cars.includes(settings.vehicle) ? settings.vehicle : (cars[0] ?? null);
  const driver: Owner = settings.driver === 'p2' ? 'p2' : 'p1';
  const [picked, setPicked] = useState<string | null>(null);
  const papers = controlDocs(docs, car, driver);
  const doc = papers.find((d) => d.type === picked) ?? papers[0];
  const now = new Date();

  const exit = async () => {
    if (await authenticate('Quitter le contrôle routier')) onExit();
  };

  return (
    <Screen background={C.blue}>
      <T kind="title" color={C.white}>Contrôle routier</T>
      {cars.length > 1 && (
        <Pick label="Véhicule" value={car} onPick={(v) => setSetting('vehicle', v)} options={cars.map((c) => ({ value: c, label: familyName(c) }))} />
      )}
      <Pick label="Conducteur" value={driver} onPick={(v) => setSetting('driver', v)} options={[{ value: 'p1', label: owners.p1 }, { value: 'p2', label: owners.p2 }]} />
      {doc ? (
        <>
          <Pages key={doc.id} uris={pageUris(doc)} height={260} light />
          <View style={{ alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: C.white }}>
            <T kind="strong" color={STATUS_COLOR[validity(doc, now)]}>{longStatus(doc, now)}</T>
          </View>
          <Pick label="Document" value={doc.type} onPick={setPicked} options={papers.map((d) => ({ value: d.type, label: DOC_TYPES[d.type].label }))} />
        </>
      ) : (
        <T color={C.white}>Aucun papier à montrer. Scannez d'abord votre permis et les papiers du véhicule.</T>
      )}
      <View style={{ flex: 1 }} />
      <Button label="Quitter avec Face ID" onPress={exit} style={{ backgroundColor: C.deep }} />
    </Screen>
  );
}
