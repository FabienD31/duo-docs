import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { longStatus, shortStatus, validity, type Doc } from '@/lib/logic';
import { C, F, STATUS } from '@/lib/theme';

import { Icon, type IconName } from './Icon';

const TEXT = {
  title: { fontFamily: F.heavy, fontSize: 25, lineHeight: 31 },
  heading: { fontFamily: F.heavy, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: F.regular, fontSize: 16, lineHeight: 22 },
  strong: { fontFamily: F.bold, fontSize: 16, lineHeight: 21 },
  small: { fontFamily: F.regular, fontSize: 14, lineHeight: 18 },
  label: { fontFamily: F.bold, fontSize: 14, lineHeight: 18 },
};

export function T({ kind = 'body', color = C.ink, style, ...props }: TextProps & { kind?: keyof typeof TEXT; color?: string }) {
  const header = kind === 'title' || kind === 'heading';
  return <Text accessibilityRole={header ? 'header' : undefined} maxFontSizeMultiplier={1.3} {...props} style={[TEXT[kind], { color }, style]} />;
}

/** Marge des écrans, de chaque côté. */
export const GUTTER = 18;

type ScreenProps = { children: ReactNode; inTabs?: boolean; background?: string; footer?: ReactNode };

/** Page qui ne défile que si son contenu dépasse. `footer` reste toujours visible en bas. */
export function Screen({ children, inTabs, background = C.bg, footer }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const bottom = insets.bottom + 14;
  return (
    <View style={{ flex: 1, backgroundColor: background }}>
      <ScrollView
        style={{ flex: 1 }}
        alwaysBounceVertical={false}
        contentContainerStyle={{ flexGrow: 1, gap: 10, paddingHorizontal: GUTTER, paddingTop: insets.top + 8, paddingBottom: inTabs || footer ? 14 : bottom }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets>
        {children}
      </ScrollView>
      {footer && <View style={{ paddingHorizontal: GUTTER, paddingTop: 4, paddingBottom: bottom }}>{footer}</View>}
    </View>
  );
}

const TONES = {
  main: { color: C.onBrand, icon: C.onBrand, backgroundColor: C.brand, borderColor: C.brand, shadow: C.edge },
  soft: { color: C.ink, icon: C.ink, backgroundColor: C.card, borderColor: C.line, shadow: C.line },
  danger: { color: C.bad, icon: C.bad, backgroundColor: C.card, borderColor: C.line, shadow: C.line },
  accent: { color: C.onAccent, icon: C.onAccent, backgroundColor: C.accent, borderColor: C.accent, shadow: C.shade },
  glass: { color: C.white, icon: C.white, backgroundColor: C.glass, borderColor: C.glassLine, shadow: C.shade },
};
export type Tone = keyof typeof TONES;

/** Relief commun à tout ce qui se touche : un contour, une tranche en dessous, et un enfoncement au toucher. */
export const raised = (tone: Tone, pressed = false): ViewStyle => {
  const { backgroundColor, borderColor, shadow } = TONES[tone];
  return { backgroundColor, borderColor, borderWidth: 1.5, boxShadow: `0 ${pressed ? 1 : 3}px 0 ${shadow}`, transform: [{ translateY: pressed ? 2 : 0 }] };
};

type ButtonProps = { label: string; onPress: () => void; icon?: IconName; tone?: Tone; disabled?: boolean; style?: StyleProp<ViewStyle> };

export function Button({ label, onPress, icon, tone = 'main', disabled, style }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.button, raised(tone, pressed), disabled && { opacity: 0.45 }, style]}>
      {icon && <Icon name={icon} color={TONES[tone].icon} weight={2.2} />}
      <T kind="strong" color={TONES[tone].color} numberOfLines={1} style={{ flexShrink: 1, fontFamily: F.heavy }}>{label}</T>
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, tone = 'soft' }: { icon: IconName; label: string; onPress: () => void; tone?: Tone }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [s.icon, raised(tone, pressed)]}>
      <Icon name={icon} color={TONES[tone].icon} weight={2.2} />
    </Pressable>
  );
}

export const BackButton = ({ onPress }: { onPress: () => void }) => <IconButton icon="back" label="Retour" onPress={onPress} />;

/** Titre de page, avec le retour à gauche et une action à droite. */
export function Header({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <View style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      {onBack && <BackButton onPress={onBack} />}
      <T kind="title" numberOfLines={1} style={{ flex: 1 }}>{title}</T>
      {right}
    </View>
  );
}

/** Bouton vertical : une icône et un mot. */
export function Tile({ icon, label, onPress, tone = 'soft', tint, selected, height = 66, children }: {
  icon: IconName; label: string; onPress: () => void; tone?: Tone; tint?: string; selected?: boolean; height?: number; children?: ReactNode;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} style={({ pressed }) => [s.tile, { height }, raised(tone, pressed)]}>
      <Icon name={icon} size={27} color={tint ?? TONES[tone].icon} />
      <T kind="label" color={TONES[tone].color} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>{label}</T>
      {children}
    </Pressable>
  );
}

export type Option<V> = { value: V; label: string; icon?: IconName };

type ChoicesProps<V> = {
  label: string; options: Option<V>[]; isOn: (v: V) => boolean; onPick: (v: V) => void;
  /** Montre l'icône et le texte. Sinon, l'icône remplace le texte. */
  both?: boolean;
  /** Largeur selon le texte, avec retour à la ligne. */
  fit?: boolean; on?: Tone; off?: Tone; height?: number;
};

/** Rangée de choix. Un texte trop long est coupé par « … ». */
export function Choices<V>({ label, options, isOn, onPick, both, fit, on = 'main', off = 'soft', height = 44 }: ChoicesProps<V>) {
  return (
    <View accessibilityLabel={label} style={s.choices}>
      {options.map((o) => {
        const selected = isOn(o.value);
        const tone = selected ? on : off;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="button"
            accessibilityLabel={o.label}
            accessibilityState={{ selected }}
            onPress={() => onPick(o.value)}
            style={({ pressed }) => [s.choice, { height }, fit ? { flexBasis: 'auto', maxWidth: 130 } : { flexBasis: options.length > 6 ? '22%' : 0 }, raised(tone, pressed)]}>
            {o.icon && <Icon name={o.icon} size={22} color={TONES[tone].icon} />}
            {(both || !o.icon) && (
              <T kind="strong" color={TONES[tone].color} numberOfLines={1} style={{ flexShrink: 1, fontSize: 15 }}>{o.label}</T>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

export function StatusBadge({ doc, long }: { doc: Pick<Doc, 'expiresOn'>; long?: boolean }) {
  const now = new Date();
  const { color, background } = STATUS[validity(doc, now)];
  return (
    <View style={[s.badge, { backgroundColor: background }, long && { paddingVertical: 10, alignItems: 'center' }]}>
      <T kind={long ? 'strong' : 'label'} color={color} style={{ fontFamily: F.heavy }}>{long ? longStatus(doc, now) : shortStatus(doc, now)}</T>
    </View>
  );
}

/** Icône dans un carré de couleur. */
export function Badge({ icon, color = C.onSoft, background = C.soft, size = 44 }: { icon: IconName; color?: string; background?: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.28, backgroundColor: background, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={size * 0.58} color={color} />
    </View>
  );
}

export const inputStyle = {
  minHeight: 46, paddingHorizontal: 14, borderWidth: 1.5, borderColor: C.muted, borderRadius: 13, backgroundColor: C.card, fontFamily: F.semi, fontSize: 16, color: C.ink,
} as const;

const s = StyleSheet.create({
  button: { minHeight: 52, borderRadius: 16, paddingHorizontal: 16, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center' },
  icon: { width: 48, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  tile: { flex: 1, borderRadius: 16, paddingHorizontal: 2, alignItems: 'center', justifyContent: 'center', gap: 3 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { flexGrow: 1, minWidth: 0, paddingHorizontal: 6, borderRadius: 13, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 9 },
});
