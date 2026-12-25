import { Image } from 'expo-image';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { C } from '@/lib/theme';

import { T } from './ui';
import { Zoom } from './Zoom';

/** Pages scannées, à faire défiler de gauche à droite et à agrandir avec deux doigts. */
export function Pages({ uris, width, height, background = C.card }: { uris: string[]; width: number; height: number; background?: string }) {
  const [page, setPage] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  return (
    <View>
      <ScrollView
        horizontal
        pagingEnabled
        scrollEnabled={!zoomed}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        style={{ width, height, borderRadius: 12, backgroundColor: background }}>
        {uris.map((uri, i) => (
          <Zoom key={uri} width={width} height={height} onZoom={setZoomed}>
            <Image source={uri} style={{ width, height }} contentFit="contain" accessibilityLabel={`Page ${i + 1} du document`} />
          </Zoom>
        ))}
      </ScrollView>
      {uris.length > 1 && (
        <View pointerEvents="none" style={{ position: 'absolute', right: 8, bottom: 8, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 9, backgroundColor: C.black }}>
          <T kind="label" color={C.white}>{Math.min(page, uris.length - 1) + 1}/{uris.length}</T>
        </View>
      )}
    </View>
  );
}
