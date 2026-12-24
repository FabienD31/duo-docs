import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Switch, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DateField } from '@/components/DateField';
import { FamilyTree } from '@/components/FamilyTree';
import { Icon } from '@/components/Icon';
import { Pages } from '@/components/Pages';
import { Button, Choices, GUTTER, Header, IconButton, inputStyle, raised, Screen, T, Tile } from '@/components/ui';
import { DOC_TYPES, familyName, SEP, SHARED, toIso, typeForFamily, type DocType, type Owner } from '@/lib/logic';
import { useBackButton } from '@/lib/device';
import { capture, inExpoGo, SOURCES, type Source } from '@/lib/scanner';
import { useStore } from '@/lib/store';
import { C, TYPE_ICONS } from '@/lib/theme';

const TYPES = Object.keys(DOC_TYPES) as DocType[];
const TYPE_ROWS = [TYPES.slice(0, 4), TYPES.slice(4)];

/** Scan puis classement. `replace` : nouvelle version d'un document. `edit` : informations seules, sans scan. `family` : ajout depuis une famille. */
export default function Scan() {
  const { replace, edit, family: into } = useLocalSearchParams<{ replace?: string; edit?: string; family?: string }>();
  const { docs, people, ownerName, ownerOptions, create, update } = useStore();
  const [source] = useState(() => docs.find((d) => d.id === (edit ?? replace)));
  const editing = !!edit;
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();

  /** `family` : choix de la famille, ouvert depuis le classement. */
  const [step, setStep] = useState<'photo' | 'check' | 'form' | 'family'>(editing ? 'form' : 'photo');

  const [scans, setScans] = useState<string[]>([]);
  const [twoSided, setTwoSided] = useState(source?.pages === 2);
  /** Recto déjà pris, en attente du verso. */
  const [front, setFront] = useState<string[] | null>(null);
  const firstType = source?.type ?? (into ? typeForFamily(into) : 'permis');
  const [type, setType] = useState<DocType>(firstType);
  const [name, setName] = useState(source?.name ?? (firstType === 'autre' ? '' : DOC_TYPES[firstType].label));
  const [family, setFamily] = useState(source?.family ?? into ?? DOC_TYPES[firstType].family);
  const [owner, setOwner] = useState<Owner>(source?.owner ?? people[0]?.id ?? SHARED);
  const [expiresOn, setExpiresOn] = useState<string | null>(editing ? (source?.expiresOn ?? null) : null);
  const [keepOld, setKeepOld] = useState(false);
  const [target, setTarget] = useState(family);
  const [saving, setSaving] = useState(false);

  const finish = (pages: string[]) => {
    setScans(pages);
    setFront(null);
    setStep('check');
  };
  const take = async (from: Source) => {
    try {
      const pages = await capture(from);
      if (!pages) return;
      if (step === 'check') return setScans([...scans, ...pages]);
      const all = [...(front ?? []), ...pages];
      if (twoSided && all.length < 2) setFront(all);
      else finish(all);
    } catch {
      Alert.alert('Photo impossible', `Vérifiez que l'app a accès à l'appareil photo, dans Réglages > ${inExpoGo ? 'Expo Go' : 'Duo Docs'}.`);
    }
  };

  const redo = () => {
    setScans([]);
    setStep('photo');
  };
  const [main, other] = SOURCES;

  const back = () => {
    if (step === 'family') setStep('form');
    else if (step === 'form') setStep('check');
    else if (step === 'check') redo();
    else setFront(null);
  };
  useBackButton(saving || step === 'family' || step === 'check' || (step === 'form' && !editing) || front ? (saving ? () => {} : back) : null);

  const pickType = (t: DocType) => {
    // Le nom et la famille proposés suivent le type, sauf s'ils ont été changés à la main.
    if (name === DOC_TYPES[type].label) setName(t === 'autre' ? '' : DOC_TYPES[t].label);
    else if (!name) setName(DOC_TYPES[t].label);
    if (!into && family === DOC_TYPES[type].family) setFamily(DOC_TYPES[t].family);
    setType(t);
  };

  const confirmSave = () => {
    if (editing || !source?.expiresOn || expiresOn) return save();
    Alert.alert("Pas de date d'expiration", "L'ancienne version en avait une. Sans date, vous ne serez pas prévenu.", [
      { text: 'Ajouter la date', style: 'cancel' },
      { text: 'Enregistrer sans date', onPress: save },
    ]);
  };

  const save = async () => {
    const fields = {
      type, owner, expiresOn, name: name.trim(), family,
      reminders: source?.reminders ?? [30, 7],
    };
    if (!fields.name) return Alert.alert('Nom manquant', 'Donnez un nom au document.');
    setSaving(true);
    try {
      if (editing && source) {
        await update({ ...source, ...fields });
        router.back();
      } else {
        const id = await create(fields, scans, source && !keepOld ? source.id : undefined);
        if (source) router.back();
        router.replace({ pathname: '/document/[id]', params: { id } });
      }
    } catch (e) {
      console.warn(e);
      setSaving(false);
      Alert.alert('Enregistrement impossible', "Le document n'a pas été enregistré. Vérifiez l'espace libre sur le téléphone, puis réessayez.");
    }
  };

  if (step === 'photo') {
    return (
      <View style={{ flex: 1, backgroundColor: C.black, paddingTop: insets.top + 8 }}>
        <View style={{ paddingHorizontal: GUTTER, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconButton icon={front ? 'back' : 'close'} label={front ? 'Reprendre le recto' : 'Annuler'} tone="glass" onPress={() => (front ? setFront(null) : router.back())} />
          <T kind="title" numberOfLines={1} style={{ flex: 1 }}>{front ? 'Retournez-le' : source ? 'Nouvelle version' : 'Scanner'}</T>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: GUTTER }}>
          <View style={{ width: '88%', maxWidth: 340, aspectRatio: 1.5, borderRadius: 18, borderWidth: 4, borderColor: C.accent, backgroundColor: C.glass, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Icon name={twoSided ? 'double' : 'single'} size={56} weight={1.6} color={C.accent} />
            {twoSided && <T kind="heading" color={C.accent}>{front ? 'Verso' : 'Recto'}</T>}
          </View>
          <T style={{ textAlign: 'center' }}>
            {front ? 'Le recto est pris. Le verso ira dans le même PDF.' : inExpoGo ? 'Cadrez au plus près : pas de détourage dans Expo Go.' : 'Le document est détouré tout seul.'}
          </T>
        </View>
        <View style={{ paddingHorizontal: GUTTER, paddingTop: 12, paddingBottom: insets.bottom + 18, gap: 16 }}>
          {!front && (
            <Choices label="Faces à photographier" both on="accent" off="glass" options={[{ value: false, label: 'Recto', icon: 'single' }, { value: true, label: 'Recto verso', icon: 'double' }]} isOn={(v) => v === twoSided} onPick={setTwoSided} />
          )}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ width: 52 }}>{other && <IconButton icon="image" label={other.label} tone="glass" onPress={() => take(other.source)} />}</View>
            <Pressable accessibilityRole="button" accessibilityLabel={main.label} onPress={() => take(main.source)} style={({ pressed }) => ({ width: 84, height: 84, borderRadius: 42, borderWidth: 4, borderColor: C.white, padding: 5, opacity: pressed ? 0.7 : 1 })}>
              <View style={{ flex: 1, borderRadius: 40, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' }}><Icon name="scan" size={32} color={C.black} /></View>
            </Pressable>
            <View style={{ width: 52 }}>{front && <IconButton icon="right" label="Garder le recto seul" tone="glass" onPress={() => finish(front)} />}</View>
          </View>
        </View>
      </View>
    );
  }

  if (step === 'check') {
    const free = window.height - insets.top - insets.bottom - 230;
    return (
      <Screen
        background={C.black}
        footer={
          <View style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button label="Refaire" icon="redo" tone="glass" onPress={redo} style={{ flex: 1 }} />
              <Button label="Page" icon="plus" tone="glass" onPress={() => take(main.source)} style={{ flex: 1 }} />
            </View>
            <Button label="Continuer" icon="check" onPress={() => setStep('form')} />
          </View>
        }>
        <Header
          title="Vérifier"
          right={
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 12, backgroundColor: C.glass }}>
              <Icon name="file" size={20} color={C.white} />
              <T kind="strong">{scans.length} page{scans.length > 1 ? 's' : ''}</T>
            </View>
          }
        />
        <Pages uris={scans} width={window.width - GUTTER * 2} height={Math.max(220, free)} background="transparent" />
      </Screen>
    );
  }

  if (step === 'family') {
    const choose = () => {
      setFamily(target);
      setStep('form');
    };
    return (
      <Screen footer={<Button label={`Choisir ${familyName(target)}`} icon="check" onPress={choose} />}>
        <Header title="Ranger dans" onBack={() => setStep('form')} />
        <FamilyTree value={target} onChange={setTarget} />
      </Screen>
    );
  }

  return (
    <Screen footer={<Button label={saving ? 'Enregistrement…' : editing ? 'Enregistrer' : 'Enregistrer en PDF'} icon="check" disabled={saving} onPress={confirmSave} />}>
      <Header title={editing ? 'Modifier' : 'Classer'} onBack={() => (editing ? router.back() : setStep('check'))} />
      {TYPE_ROWS.map((row, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 9 }}>
          {row.map((t) => (
            <Tile key={t} icon={TYPE_ICONS[t]} label={DOC_TYPES[t].short} selected={t === type} tone={t === type ? 'main' : 'soft'} height={58} onPress={() => pickType(t)} />
          ))}
        </View>
      ))}
      <View style={{ gap: 4 }}>
        <T kind="label" color={C.muted}>Nom</T>
        <TextInput value={name} onChangeText={setName} keyboardAppearance="dark" accessibilityLabel="Nom" style={inputStyle} />
      </View>
      <View style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Icon name="calendar" color={C.brand} />
        <T kind="strong" style={{ flex: 1 }}>{expiresOn ? 'Expire le' : "N'expire pas"}</T>
        {expiresOn && <DateField value={expiresOn} onChange={setExpiresOn} />}
        <Switch accessibilityLabel="Ce document expire" value={!!expiresOn} onValueChange={(on) => setExpiresOn(on ? toIso(new Date()) : null)} trackColor={{ true: C.edge }} />
      </View>
      <View style={{ gap: 4 }}>
        <T kind="label" color={C.muted}>Rangé dans</T>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Rangé dans ${family}. Changer de famille`}
          onPress={() => { setTarget(family); setStep('family'); }}
          style={({ pressed }) => [{ minHeight: 46, paddingHorizontal: 12, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }, raised('soft', pressed)]}>
          <Icon name="folder" color={C.brand} />
          <T kind="strong" numberOfLines={1} ellipsizeMode="head" style={{ flex: 1 }}>{family.replaceAll(SEP, ' › ')}</T>
          <Icon name="right" size={20} weight={2.6} color={C.ink} />
        </Pressable>
      </View>
      <View style={{ gap: 4 }}>
        <T kind="label" color={C.muted} numberOfLines={1}>À qui : {owner === SHARED ? 'tout le monde' : ownerName(owner)}</T>
        <Choices<Owner>
          label="Appartient à"
          fit
          options={ownerOptions}
          isOn={(o) => o === owner}
          onPick={setOwner}
        />
      </View>
      {!editing && source && (
        <View style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Icon name="redo" color={C.brand} />
          <T kind="strong" style={{ flex: 1 }}>Remplacer l'ancienne version</T>
          <Switch accessibilityLabel="Remplacer l'ancienne version" value={!keepOld} onValueChange={(on) => setKeepOld(!on)} trackColor={{ true: C.edge }} />
        </View>
      )}
    </Screen>
  );
}
