import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { authenticate } from '@/lib/auth';
import { isAway, useBackButton } from '@/lib/device';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

import { Control } from './Control';
import { Logo } from './Logo';
import { Button, T } from './ui';

const OpenControl = createContext<() => void>(() => {});
export const useOpenControl = () => useContext(OpenControl);

/** Verrou biométrique, écran masqué dans le sélecteur d'apps et mode contrôle routier, par-dessus toute la navigation. */
export function Gate({ children }: { children: ReactNode }) {
  const { settings, setSetting } = useStore();
  const lockOn = settings.faceId !== '0';
  // Mémorisé : fermer puis rouvrir l'app ne fait pas sortir du mode contrôle.
  const control = settings.control === '1';
  const [locked, setLocked] = useState(lockOn);
  const [active, setActive] = useState(true);

  const unlock = useCallback(async () => {
    if (await authenticate('Ouvrir Duo Docs')) setLocked(false);
  }, []);

  // Une seule demande par passage en arrière-plan : un refus laisse le bouton « Déverrouiller ».
  const asked = useRef(false);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      setActive(state === 'active');
      if (state !== 'background' || isAway()) return;
      asked.current = false;
      if (lockOn) setLocked(true);
    });
    return () => sub.remove();
  }, [lockOn]);

  const showLock = locked && !control;
  useEffect(() => {
    if (!showLock || !active || asked.current) return;
    asked.current = true;
    unlock();
  }, [showLock, active, unlock]);

  // Sans ceci, le bouton Retour d'Android ferait naviguer l'app sous le verrou ou le contrôle.
  useBackButton(showLock || control ? () => {} : null);

  const exitControl = () => {
    setLocked(false);
    setSetting('control', '0');
  };

  return (
    <OpenControl.Provider value={() => setSetting('control', '1')}>
      <View style={{ flex: 1 }} accessibilityElementsHidden={control || showLock} importantForAccessibility={control || showLock ? 'no-hide-descendants' : 'auto'}>{children}</View>
      {control && <View style={StyleSheet.absoluteFill} accessibilityViewIsModal><Control onExit={exitControl} /></View>}
      {(showLock || (!active && !control)) && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: C.hero, alignItems: 'center', justifyContent: 'center', gap: 18 }]} accessibilityViewIsModal>
          <Logo size={84} background={C.hero} />
          <T kind="title">Duo Docs</T>
          {showLock && <Button label="Déverrouiller" icon="lock" onPress={unlock} />}
        </View>
      )}
    </OpenControl.Provider>
  );
}
