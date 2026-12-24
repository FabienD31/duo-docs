import { SymbolView, type SFSymbol } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type TextProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, F } from '@/lib/theme';

const TEXT = {
  title: { fontFamily: F.heavy, fontSize: 32, lineHeight: 38 },
  heading: { fontFamily: F.heavy, fontSize: 20, lineHeight: 26 },
  body: { fontFamily: F.regular, fontSize: 16, lineHeight: 22 },
  strong: { fontFamily: F.bold, fontSize: 16, lineHeight: 22 },
  small: { fontFamily: F.regular, fontSize: 14, lineHeight: 19 },
};

export function T({ kind = 'body', color = C.ink, style, ...props }: TextProps & { kind?: keyof typeof TEXT; color?: string }) {
  const header = kind === 'title' || kind === 'heading';
  return <Text accessibilityRole={header ? 'header' : undefined} {...props} style={[TEXT[kind], { color }, style]} />;
}

export function Screen({ children, inTabs, background = C.white }: { children: ReactNode; inTabs?: boolean; background?: string }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: background }}
      contentContainerStyle={{
        flexGrow: 1, gap: 18, paddingHorizontal: 20, paddingTop: insets.top + 12, paddingBottom: inTabs ? 24 : insets.bottom + 24,
      }}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets>
      {children}
    </ScrollView>
  );
}

type ButtonProps = { label: string; onPress: () => void; kind?: 'main' | 'soft' | 'link' | 'danger'; disabled?: boolean; style?: ViewStyle };

export function Button({ label, onPress, kind = 'main', disabled, style }: ButtonProps) {
  const color = { main: C.white, soft: C.ink, link: C.blue, danger: C.red }[kind];
  const backgroundColor = { main: C.blue, soft: C.field, link: 'transparent', danger: 'transparent' }[kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.button, { backgroundColor, opacity: disabled ? 0.5 : pressed ? 0.7 : 1 }, style]}>
      <T kind="strong" color={color}>{label}</T>
    </Pressable>
  );
}

export function BackButton({ onPress }: { onPress: () => void }) {
  return <Button label="Retour" kind="link" onPress={onPress} style={{ alignSelf: 'flex-start', minHeight: 44, paddingHorizontal: 0 }} />;
}

export function IconButton({ icon, label, onPress }: { icon: SFSymbol; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={s.icon}>
      <SymbolView name={icon} size={22} tintColor={C.ink} />
    </Pressable>
  );
}

export type Option<V> = { value: V; label: string };

export function Chips<V>({ label, options, isOn, onPick }: { label: string; options: Option<V>[]; isOn: (v: V) => boolean; onPick: (v: V) => void }) {
  return (
    <View style={{ gap: 8 }}>
      <T kind="strong">{label}</T>
      <View style={s.chips}>
        {options.map((o) => {
          const on = isOn(o.value);
          return (
            <Pressable
              key={o.label}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => onPick(o.value)}
              style={[s.chip, on && { backgroundColor: C.blue }]}>
              <Text style={{ fontFamily: F.semi, fontSize: 15, color: on ? C.white : C.ink }}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export const inputStyle = {
  minHeight: 48, paddingHorizontal: 14, borderWidth: 1, borderColor: C.border, borderRadius: 12, fontFamily: F.regular, fontSize: 16, color: C.ink,
} as const;

const s = StyleSheet.create({
  button: { minHeight: 50, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  icon: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.field, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: C.field, justifyContent: 'center' },
});
