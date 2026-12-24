import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Pressable } from 'react-native';

import { isAndroid } from '@/lib/device';
import { formatDate, fromIso, toIso } from '@/lib/logic';
import { C } from '@/lib/theme';

import { raised, T } from './ui';

/** Date au format AAAA-MM-JJ. Sur Android, le calendrier est une fenêtre ouverte par un bouton. */
export function DateField({ value, onChange }: { value: string; onChange: (iso: string) => void }) {
  const date = fromIso(value);
  const pick = (_: unknown, d: Date) => onChange(toIso(d));
  if (!isAndroid) {
    return <DateTimePicker value={date} mode="date" display="compact" locale="fr-FR" themeVariant="dark" accentColor={C.brand} onValueChange={pick} />;
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Expire le ${formatDate(value)}. Changer la date`}
      onPress={() => DateTimePickerAndroid.open({ value: date, mode: 'date', onValueChange: pick })}
      style={({ pressed }) => [{ minHeight: 38, paddingHorizontal: 12, borderRadius: 12, justifyContent: 'center' }, raised('soft', pressed)]}>
      <T kind="strong">{formatDate(value)}</T>
    </Pressable>
  );
}
