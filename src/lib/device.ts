import { useEffect } from 'react';
import { BackHandler, Platform } from 'react-native';

export const isAndroid = Platform.OS === 'android';

let running = 0;
/** Vrai sur Android pendant une action qui passe par un autre écran du téléphone. */
export const isAway = () => isAndroid && running > 0;

/**
 * Android met l'app en arrière-plan dès que le scanner, l'empreinte ou une autorisation s'affiche.
 * Le verrou ne doit pas y voir une sortie de l'app.
 */
export async function away<R>(work: () => Promise<R>): Promise<R> {
  running++;
  try {
    return await work();
  } finally {
    running--;
  }
}

/** Remplace l'effet du bouton Retour d'Android. Sans `action`, il garde son effet normal. */
export function useBackButton(action: (() => void) | null) {
  // Réabonné à chaque rendu : la dernière inscription est servie en premier.
  useEffect(() => {
    if (!isAndroid || !action) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      action();
      return true;
    });
    return () => sub.remove();
  });
}
