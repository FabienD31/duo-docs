import { isRunningInExpoGo } from 'expo';
import * as LocalAuthentication from 'expo-local-authentication';
import { useEffect, useState } from 'react';

const { AuthenticationType, SecurityLevel } = LocalAuthentication;

/** Touch ID, Face ID ou, sans biométrie, le code de l'iPhone. */
export async function lockName(): Promise<string> {
  const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
  if (types.includes(AuthenticationType.FACIAL_RECOGNITION)) return 'Face ID';
  return types.includes(AuthenticationType.FINGERPRINT) ? 'Touch ID' : "Code de l'iPhone";
}

export function useLockName(): string {
  const [name, setName] = useState('Touch ID ou Face ID');
  useEffect(() => {
    lockName().then(setName, () => {});
  }, []);
  return name;
}

/** Touch ID ou Face ID, avec le code de l'iPhone en secours. Un iPhone sans code ne peut rien vérifier : on laisse passer. */
export async function authenticate(reason: string): Promise<boolean> {
  // Expo Go ne gère pas Face ID : sans ceci, l'app resterait verrouillée. La doc d'Expo n'exclut pas Touch ID.
  if (isRunningInExpoGo() && (await lockName()) === 'Face ID') return true;
  if ((await LocalAuthentication.getEnrolledLevelAsync()) === SecurityLevel.NONE) return true;
  return (await LocalAuthentication.authenticateAsync({ promptMessage: reason, cancelLabel: 'Annuler' })).success;
}
