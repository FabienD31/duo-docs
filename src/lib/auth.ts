import * as LocalAuthentication from 'expo-local-authentication';

/** Face ID, avec le code de l'iPhone en secours. Un iPhone sans code ne peut rien vérifier : on laisse passer. */
export async function authenticate(reason: string): Promise<boolean> {
  if ((await LocalAuthentication.getEnrolledLevelAsync()) === LocalAuthentication.SecurityLevel.NONE) return true;
  return (await LocalAuthentication.authenticateAsync({ promptMessage: reason, cancelLabel: 'Annuler' })).success;
}
