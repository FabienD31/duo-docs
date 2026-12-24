import { isRunningInExpoGo } from 'expo';
import { Alert } from 'react-native';

export const inExpoGo = isRunningInExpoGo();

/** Renvoie les adresses des pages, ou null si l'utilisateur annule. */
export async function scanPages(): Promise<string[] | null> {
  return inExpoGo ? pickPhotos() : scanDocument();
}

// Chargé à la demande : ce module natif n'existe pas dans Expo Go et ferait échouer le démarrage.
async function scanDocument() {
  const { default: DocumentScanner, ScanDocumentResponseStatus } =
    require('react-native-document-scanner-plugin') as typeof import('react-native-document-scanner-plugin');
  const { scannedImages, status } = await DocumentScanner.scanDocument({ croppedImageQuality: 80 });
  if (status !== ScanDocumentResponseStatus.Success || !scannedImages?.length) return null;
  return scannedImages.map((uri) => (uri.startsWith('file://') ? uri : `file://${uri}`));
}

/** Repli pour Expo Go : une photo sans détourage. */
async function pickPhotos() {
  const source = await new Promise<'camera' | 'library' | null>((resolve) =>
    Alert.alert('Essai dans Expo Go', "Le détourage automatique n'est disponible que dans l'app installée.", [
      { text: 'Prendre une photo', onPress: () => resolve('camera') },
      { text: 'Choisir dans Photos', onPress: () => resolve('library') },
      { text: 'Annuler', style: 'cancel', onPress: () => resolve(null) },
    ]),
  );
  if (!source) return null;
  const ImagePicker = require('expo-image-picker') as typeof import('expo-image-picker');
  if (source === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
    throw new Error("Accès à l'appareil photo refusé");
  }
  const options = { mediaTypes: 'images' as const, quality: 0.8 };
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync({ ...options, allowsMultipleSelection: true });
  return result.canceled ? null : result.assets.map((a) => a.uri);
}
