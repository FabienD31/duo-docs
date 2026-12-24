import { router, useLocalSearchParams } from 'expo-router';
import { Alert, useWindowDimensions, View } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { Pages } from '@/components/Pages';
import { BackButton, Button, Choices, GUTTER, Header, IconButton, Screen, StatusBadge, T, Tile } from '@/components/ui';
import { isAndroid } from '@/lib/device';
import { pageUris, previewPdf, sharePdf } from '@/lib/files';
import { longStatus, REMINDER_CHOICES, SEP, SHARED } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

const failed = () => Alert.alert('Fichier illisible', "Le PDF n'a pas pu être ouvert. Scannez à nouveau le document.");

/** Android confie le PDF à une autre app, qui peut manquer. */
const noViewer = () => (isAndroid ? Alert.alert('Ouverture impossible', "Installez une app qui lit les PDF, ou touchez l'aperçu avec deux doigts pour l'agrandir.") : failed());

export default function DocumentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { docs, ownerName, update, remove } = useStore();
  const window = useWindowDimensions();
  const doc = docs.find((d) => d.id === id);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  if (!doc) {
    return (
      <Screen>
        <Header title="Document" onBack={back} />
        <T>Ce document n'existe plus.</T>
      </Screen>
    );
  }
  const confirmRemove = () =>
    Alert.alert(`Supprimer « ${doc.name} » ?`, "Le PDF sera effacé du téléphone. Cette action est définitive.", [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => { back(); remove(doc.id); } },
    ]);
  const toggle = (n: number) =>
    update({ ...doc, reminders: doc.reminders.includes(n) ? doc.reminders.filter((x) => x !== n) : [...doc.reminders, n] });
  const actions: [IconName, string, () => void][] = [
    ['eye', 'Ouvrir', () => previewPdf(doc.id).catch(noViewer)],
    ['share', 'Partager', () => sharePdf(doc).catch(failed)],
    ['move', 'Déplacer', () => router.push({ pathname: '/deplacer', params: { id: doc.id } })],
    ['edit', 'Modifier', () => router.push({ pathname: '/scan', params: { edit: doc.id } })],
  ];
  const facts: [IconName, string][] = [
    ['calendar', longStatus(doc, new Date())],
    doc.owner === SHARED ? ['users', 'Tout le monde'] : ['user', ownerName(doc.owner)],
    ['phone', `Téléphone seul, PDF de ${doc.pages} page${doc.pages > 1 ? 's' : ''}`],
  ];

  return (
    <Screen footer={<Button label="Nouvelle version" icon="scan" onPress={() => router.push({ pathname: '/scan', params: { replace: doc.id } })} />}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <BackButton onPress={back} />
        <Pages uris={pageUris(doc)} width={window.width - GUTTER * 2 - 2 * (48 + 10)} height={155} />
        <IconButton icon="trash" label="Supprimer" tone="danger" onPress={confirmRemove} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <T kind="title" numberOfLines={2} style={{ fontSize: 23, lineHeight: 28 }}>{doc.name}</T>
          <T kind="small" color={C.muted}>{doc.family.replaceAll(SEP, ' › ')}</T>
        </View>
        <StatusBadge doc={doc} />
      </View>
      <View style={{ flexDirection: 'row', gap: 9 }}>
        {actions.map(([icon, label, go]) => <Tile key={label} icon={icon} label={label} tint={C.brand} onPress={go} />)}
      </View>
      {doc.expiresOn && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
          <Icon name="bell" size={28} color={C.muted} />
          <View style={{ flex: 1 }}>
            <Choices
              label="Me prévenir avant"
              both
              options={REMINDER_CHOICES.map((n) => ({ value: n, label: `${n} j`, icon: doc.reminders.includes(n) ? 'check' : undefined }))}
              isOn={(n) => doc.reminders.includes(n)}
              onPick={toggle}
            />
          </View>
        </View>
      )}
      <View style={{ paddingHorizontal: 14, paddingVertical: 4, borderRadius: 16, backgroundColor: C.card }}>
        {facts.map(([icon, text]) => (
          <View key={icon} style={{ minHeight: 35, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Icon name={icon} size={21} color={C.muted} />
            <T kind="strong" numberOfLines={1} style={{ flex: 1, fontSize: 15 }}>{text}</T>
          </View>
        ))}
      </View>
    </Screen>
  );
}
