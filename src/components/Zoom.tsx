import { useState, type ReactNode } from 'react';
import { ScrollView } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { isAndroid } from '@/lib/device';

type Props = { width: number; height: number; children: ReactNode; onZoom: (zoomed: boolean) => void };
const MAX = 4;

/** Agrandit son contenu avec deux doigts. */
export const Zoom = (props: Props) => (isAndroid ? <Pinch {...props} /> : <Native {...props} />);

const Native = ({ width, height, children }: Props) => (
  <ScrollView style={{ width, height }} maximumZoomScale={MAX} minimumZoomScale={1} centerContent showsVerticalScrollIndicator={false} showsHorizontalScrollIndicator={false}>
    {children}
  </ScrollView>
);

/** ScrollView ne sait pas agrandir sur Android. */
function Pinch({ width, height, children, onZoom }: Props) {
  const [zoomed, setZoomed] = useState(false);
  const scale = useSharedValue(1), x = useSharedValue(0), y = useSharedValue(0);
  const startScale = useSharedValue(1), startX = useSharedValue(0), startY = useSharedValue(0);
  const change = (on: boolean) => {
    setZoomed(on);
    onZoom(on);
  };
  // Le document ne sort jamais de son cadre.
  const clamp = (v: number, size: number) => {
    'worklet';
    const max = (size * (scale.value - 1)) / 2;
    return Math.min(max, Math.max(-max, v));
  };
  const pinch = Gesture.Pinch()
    .onStart(() => { startScale.value = scale.value; })
    .onUpdate((e) => {
      scale.value = Math.min(MAX, Math.max(1, startScale.value * e.scale));
      x.value = clamp(x.value, width);
      y.value = clamp(y.value, height);
    })
    .onEnd(() => {
      const on = scale.value > 1.05;
      if (!on) scale.value = withTiming(1);
      scheduleOnRN(change, on);
    });
  const pan = Gesture.Pan()
    .minPointers(zoomed ? 1 : 2)
    .onStart(() => { startX.value = x.value; startY.value = y.value; })
    .onUpdate((e) => {
      x.value = clamp(startX.value + e.translationX, width);
      y.value = clamp(startY.value + e.translationY, height);
    });
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }, { scale: scale.value }] }));
  return (
    <GestureHandlerRootView style={{ width, height, overflow: 'hidden' }}>
      <GestureDetector gesture={Gesture.Simultaneous(pinch, pan)}>
        <Animated.View style={[{ width, height }, style]}>{children}</Animated.View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}
