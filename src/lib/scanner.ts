import { isRunningInExpoGo } from 'expo';

import { away, isAndroid } from './device';

export const inExpoGo = isRunningInExpoGo();

/** `scanner` : détourage automatique, app installée seulement. Les deux autres remplacent le scan dans Expo Go. */
export type Source = 'scanner' | 'camera' | 'library';

const LIBRARY = { source: 'library' as const, label: 'Choisir dans Photos' };
export const SOURCES: { source: Source; label: string }[] = inExpoGo
  ? [{ source: 'camera', label: 'Prendre la photo' }, LIBRARY]
  : [{ source: 'scanner', label: 'Scanner' }, ...(isAndroid ? [LIBRARY] : [])];

/** Renvoie les adresses des pages, ou null si l'utilisateur annule. */
export const capture = (source: Source): Promise<string[] | null> =>
  away(() => (source === 'scanner' ? scanDocument() : takePhoto(source)));

// Chargé à la demande : ce module natif n'existe pas dans Expo Go et ferait échouer le démarrage.
async function scanDocument() {
  const { default: DocumentScanner, ScanDocumentResponseStatus } =
    require('react-native-document-scanner-plugin') as typeof import('react-native-document-scanner-plugin');
  const { scannedImages, status } = await DocumentScanner.scanDocument({ croppedImageQuality: 80 });
  if (status !== ScanDocumentResponseStatus.Success || !scannedImages?.length) return null;
  return scannedImages.map((uri) => (/^\w+:/.test(uri) ? uri : `file://${uri}`));
}

async function takePhoto(source: 'camera' | 'library') {
  const ImagePicker = require('expo-image-picker') as typeof import('expo-image-picker');
  if (source === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
    throw new Error("Accès à l'appareil photo refusé");
  }
  const options = { mediaTypes: 'images' as const, quality: 0.8 };
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync({ ...options, allowsMultipleSelection: true, orderedSelection: true });
  return result.canceled ? null : result.assets.map((a) => a.uri);
}
