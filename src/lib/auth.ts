import { isRunningInExpoGo } from 'expo';
import * as LocalAuthentication from 'expo-local-authentication';
import { useEffect, useState } from 'react';

import { away, isAndroid } from './device';

const { AuthenticationType, SecurityLevel } = LocalAuthentication;

/** Touch ID, Face ID ou, sans biométrie, le code du téléphone. Android ne dit pas laquelle est utilisée : le nom reste général. */
export async function lockName(): Promise<string> {
  if (isAndroid) return (await LocalAuthentication.isEnrolledAsync()) ? 'Empreinte ou visage' : 'Code du téléphone';
  const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
  if (types.includes(AuthenticationType.FACIAL_RECOGNITION)) return 'Face ID';
  return types.includes(AuthenticationType.FINGERPRINT) ? 'Touch ID' : "Code de l'iPhone";
}

export function useLockName(): string {
  const [name, setName] = useState(isAndroid ? 'Empreinte ou visage' : 'Touch ID ou Face ID');
  useEffect(() => {
    lockName().then(setName, () => {});
  }, []);
  return name;
}

/** Biométrie, avec le code du téléphone en secours. Un téléphone sans code ne peut rien vérifier : on laisse passer. */
export async function authenticate(reason: string): Promise<boolean> {
  // Expo Go ne gère pas Face ID : sans ceci, l'app resterait verrouillée. La doc d'Expo n'exclut pas Touch ID.
  if (!isAndroid && isRunningInExpoGo() && (await lockName()) === 'Face ID') return true;
  if ((await LocalAuthentication.getEnrolledLevelAsync()) === SecurityLevel.NONE) return true;
  return (await away(() => LocalAuthentication.authenticateAsync({ promptMessage: reason, cancelLabel: 'Annuler' }))).success;
}
