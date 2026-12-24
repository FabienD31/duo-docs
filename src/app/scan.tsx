import DateTimePicker from '@react-native-community/datetimepicker';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Switch, TextInput, View } from 'react-native';
import DocumentScanner, { ScanDocumentResponseStatus } from 'react-native-document-scanner-plugin';

import { Pages } from '@/components/Pages';
import { BackButton, Button, Chips, inputStyle, Screen, T } from '@/components/ui';
import { allFamilies, DOC_TYPES, fromIso, normalizeFamily, REMINDER_CHOICES, SEP, toIso, type DocType, type Owner } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

/** Scan puis classement. `replace` : nouvelle version d'un document. `edit` : informations seules, sans scan. */
export default function Scan() {
  const { replace, edit } = useLocalSearchParams<{ replace?: string; edit?: string }>();
  const { docs, families, owners, create, update } = useStore();
  const [source] = useState(() => docs.find((d) => d.id === (edit ?? replace)));
  const editing = !!edit;

  const [scans, setScans] = useState<string[]>([]);
  const [type, setType] = useState<DocType>(source?.type ?? 'permis');
  const [name, setName] = useState(source?.name ?? DOC_TYPES.permis.label);
  const [family, setFamily] = useState(source?.family ?? DOC_TYPES.permis.family);
  const [newFamily, setNewFamily] = useState('');
  const [owner, setOwner] = useState<Owner>(source?.owner ?? 'p1');
  const [expiresOn, setExpiresOn] = useState<string | null>(editing ? (source?.expiresOn ?? null) : null);
  const [keepOld, setKeepOld] = useState(false);
  const [saving, setSaving] = useState(false);

  const scan = useCallback(async (first: boolean) => {
    try {
      const { scannedImages, status } = await DocumentScanner.scanDocument({ croppedImageQuality: 80 });
      if (status === ScanDocumentResponseStatus.Success && scannedImages?.length) {
        setScans(scannedImages.map((uri) => (uri.startsWith('file://') ? uri : `file://${uri}`)));
      } else if (first) router.back();
    } catch {
      Alert.alert('Scan impossible', "Vérifiez que Duo Docs a accès à l'appareil photo, dans Réglages > Duo Docs.");
      if (first) router.back();
    }
  }, []);

  const started = useRef(false);
  useEffect(() => {
    if (editing || started.current) return;
    started.current = true;
    scan(true);
  }, [editing, scan]);

  const pickType = (t: DocType) => {
    // Le nom et la famille proposés suivent le type, sauf s'ils ont été changés à la main.
    if (name === DOC_TYPES[type].label) setName(t === 'autre' ? '' : DOC_TYPES[t].label);
    else if (!name) setName(DOC_TYPES[t].label);
    if (family === DOC_TYPES[type].family) setFamily(DOC_TYPES[t].family);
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
    const extra = normalizeFamily(newFamily);
    const fields = {
      type, owner, expiresOn, name: name.trim(), family: extra ? family + SEP + extra : family,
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
      Alert.alert('Enregistrement impossible', "Le document n'a pas été enregistré. Vérifiez l'espace libre sur l'iPhone, puis réessayez.");
    }
  };

  if (!editing && scans.length === 0) return <View style={{ flex: 1, backgroundColor: C.ink }} />;

  return (
    <Screen>
      <BackButton onPress={() => router.back()} />
      <T kind="title">{editing ? 'Modifier' : 'Classer le document'}</T>
      {!editing && (
        <>
          <Pages uris={scans} height={220} />
          <Button label="Reprendre le scan" kind="soft" onPress={() => scan(false)} />
        </>
      )}
      <Chips label="Type" options={(Object.keys(DOC_TYPES) as DocType[]).map((t) => ({ value: t, label: DOC_TYPES[t].label }))} isOn={(t) => t === type} onPick={pickType} />
      <View style={{ gap: 8 }}>
        <T kind="strong">Nom</T>
        <TextInput value={name} onChangeText={setName} accessibilityLabel="Nom" style={inputStyle} />
      </View>
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <T kind="strong">Ce document expire</T>
          <Switch accessibilityLabel="Ce document expire" value={!!expiresOn} onValueChange={(on) => setExpiresOn(on ? toIso(new Date()) : null)} trackColor={{ true: C.green }} />
        </View>
        {expiresOn && (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <T>Expire le</T>
            <DateTimePicker value={fromIso(expiresOn)} mode="date" display="compact" locale="fr-FR" onValueChange={(_, d) => setExpiresOn(toIso(d))} />
          </View>
        )}
        {expiresOn && !source && <T kind="small" color={C.muted}>Vous serez prévenu {REMINDER_CHOICES.slice(1).join(' et ')} jours avant. Modifiable ensuite.</T>}
      </View>
      <Chips label="Famille" options={allFamilies(families, docs).map((f) => ({ value: f, label: f.replaceAll(SEP, ' › ') }))} isOn={(f) => f === family} onPick={setFamily} />
      <View style={{ gap: 8 }}>
        <T kind="strong">Sous-famille (facultatif)</T>
        <TextInput value={newFamily} onChangeText={setNewFamily} accessibilityLabel="Sous-famille" placeholder="Tesla > Model Y" placeholderTextColor={C.muted} style={inputStyle} />
        {normalizeFamily(newFamily) !== '' && <T kind="small" color={C.muted}>Classé dans {family + SEP + normalizeFamily(newFamily)}</T>}
      </View>
      <Chips label="Appartient à" options={(['p1', 'p2', 'commun'] as Owner[]).map((o) => ({ value: o, label: owners[o] }))} isOn={(o) => o === owner} onPick={setOwner} />
      {!editing && source && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <T kind="strong" style={{ flex: 1 }}>Garder aussi l'ancienne version</T>
          <Switch accessibilityLabel="Garder aussi l'ancienne version" value={keepOld} onValueChange={setKeepOld} trackColor={{ true: C.green }} />
        </View>
      )}
      <Button label={saving ? 'Enregistrement…' : editing ? 'Enregistrer' : 'Enregistrer en PDF'} disabled={saving} onPress={confirmSave} />
    </Screen>
  );
}
