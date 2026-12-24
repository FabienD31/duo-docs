import { Image } from 'expo-image';
import { useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';

import { C } from '@/lib/theme';

import { T } from './ui';

/** Pages scannées, à faire défiler de gauche à droite et à agrandir avec deux doigts. */
export function Pages({ uris, height, light }: { uris: string[]; height: number; light?: boolean }) {
  const width = useWindowDimensions().width - 40;
  const [page, setPage] = useState(0);
  return (
    <View style={{ gap: 8 }}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        style={{ width, height, borderRadius: 12, backgroundColor: light ? C.deep : C.field }}>
        {uris.map((uri, i) => (
          <ScrollView key={uri} style={{ width, height }} maximumZoomScale={4} minimumZoomScale={1} centerContent showsVerticalScrollIndicator={false} showsHorizontalScrollIndicator={false}>
            <Image source={uri} style={{ width, height }} contentFit="contain" accessibilityLabel={`Page ${i + 1} du document`} />
          </ScrollView>
        ))}
      </ScrollView>
      {uris.length > 1 && (
        <T kind="small" color={light ? C.white : C.muted} style={{ textAlign: 'center' }}>Page {Math.min(page, uris.length - 1) + 1} sur {uris.length}</T>
      )}
    </View>
  );
}
