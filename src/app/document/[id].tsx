import { router, useLocalSearchParams } from 'expo-router';
import { Alert, View } from 'react-native';

import { Pages } from '@/components/Pages';
import { BackButton, Button, Chips, Screen, T } from '@/components/ui';
import { pageUris, previewPdf, sharePdf } from '@/lib/files';
import { longStatus, REMINDER_CHOICES, validity } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C, STATUS_COLOR } from '@/lib/theme';

const failed = () => Alert.alert('Fichier illisible', "Le PDF n'a pas pu être ouvert. Scannez à nouveau le document.");

export default function DocumentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { docs, ownerName, update, remove } = useStore();
  const doc = docs.find((d) => d.id === id);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  if (!doc) {
    return (
      <Screen>
        <BackButton onPress={back} />
        <T>Ce document n'existe plus.</T>
      </Screen>
    );
  }
  const now = new Date();
  const confirmRemove = () =>
    Alert.alert(`Supprimer « ${doc.name} » ?`, "Le PDF sera effacé de l'iPhone. Cette action est définitive.", [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => { back(); remove(doc.id); } },
    ]);
  const toggle = (n: number) =>
    update({ ...doc, reminders: doc.reminders.includes(n) ? doc.reminders.filter((x) => x !== n) : [...doc.reminders, n] });

  return (
    <Screen>
      <BackButton onPress={back} />
      <Pages uris={pageUris(doc)} height={260} />
      <View>
        <T kind="title" style={{ fontSize: 26, lineHeight: 32 }}>{doc.name}</T>
        <T color={C.muted}>{doc.family} · {ownerName(doc.owner)}</T>
      </View>
      <T kind="strong" color={STATUS_COLOR[validity(doc, now)]} style={{ fontSize: 18 }}>{longStatus(doc, now)}</T>
      {doc.expiresOn && (
        <Chips label="Me prévenir avant" options={REMINDER_CHOICES.map((n) => ({ value: n, label: `${n} jours` }))} isOn={(n) => doc.reminders.includes(n)} onPick={toggle} />
      )}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button label="Ouvrir le PDF" kind="soft" onPress={() => previewPdf(doc.id).catch(failed)} style={{ flex: 1 }} />
        <Button label="Partager" kind="soft" onPress={() => sharePdf(doc).catch(failed)} style={{ flex: 1 }} />
      </View>
      <Button label="Scanner la nouvelle version" onPress={() => router.push({ pathname: '/scan', params: { replace: doc.id } })} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button label="Déplacer" kind="soft" onPress={() => router.push({ pathname: '/deplacer', params: { id: doc.id } })} style={{ flex: 1 }} />
        <Button label="Modifier" kind="soft" onPress={() => router.push({ pathname: '/scan', params: { edit: doc.id } })} style={{ flex: 1 }} />
      </View>
      <Button label="Supprimer" kind="danger" onPress={confirmRemove} />
    </Screen>
  );
}
