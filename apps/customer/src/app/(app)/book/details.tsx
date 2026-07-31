import { PACKAGE_SIZES, type PackageSize } from '@lovely/shared';
import { Redirect, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Segmented } from '@/components/ui/segmented';
import { Spacing } from '@/constants/theme';
import { useBookingDraft } from '@/contexts/booking-draft';
import { PACKAGE_SIZE_LABELS } from '@/lib/delivery';
import { useTheme } from '@/hooks/use-theme';

interface TimingOption {
  key: string;
  label: string;
  /** null = deliver now. */
  iso: string | null;
}

function buildTimingOptions(): TimingOption[] {
  const now = new Date();

  const inHours = (h: number) => new Date(now.getTime() + h * 3600_000).toISOString();

  const evening = new Date(now);
  evening.setHours(18, 0, 0, 0);
  if (evening.getTime() <= now.getTime()) evening.setDate(evening.getDate() + 1);

  return [
    { key: 'now', label: 'Now', iso: null },
    { key: '1h', label: 'In 1 hour', iso: inHours(1) },
    { key: '2h', label: 'In 2 hours', iso: inHours(2) },
    { key: 'evening', label: 'This evening', iso: evening.toISOString() },
  ];
}

export default function DetailsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { draft, setSize, setScheduledFor } = useBookingDraft();

  // Rebuilt once per mount — good enough for relative presets.
  const timingOptions = useMemo(buildTimingOptions, []);

  if (!draft.pickup || !draft.dropoff) return <Redirect href="/book/pickup" />;

  const sizeOptions = PACKAGE_SIZES.map((size: PackageSize) => ({
    value: size,
    label: PACKAGE_SIZE_LABELS[size],
  }));

  const selectedTimingKey =
    draft.scheduledFor == null
      ? 'now'
      : (timingOptions.find((o) => o.iso === draft.scheduledFor)?.key ?? 'custom');

  return (
    <Screen>
      <View style={styles.field}>
        <ThemedText type="smallBold">Package size</ThemedText>
        <Segmented options={sizeOptions} value={draft.size} onChange={setSize} />
        <ThemedText type="small" themeColor="textSecondary">
          Larger packages cost a little more — you&apos;ll see the exact fare next.
        </ThemedText>
      </View>

      <View style={styles.field}>
        <ThemedText type="smallBold">When</ThemedText>
        <View style={styles.chips}>
          {timingOptions.map((option) => {
            const selected = option.key === selectedTimingKey;
            return (
              <Pressable
                key={option.key}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setScheduledFor(option.iso)}
                style={[
                  styles.chip,
                  { backgroundColor: selected ? theme.backgroundSelected : theme.backgroundElement },
                ]}>
                <ThemedText type={selected ? 'smallBold' : 'small'}>{option.label}</ThemedText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ThemedText type="small" themeColor="textSecondary">
        Adding a package photo arrives with a later update.
      </ThemedText>

      <Button title="See price" onPress={() => router.push('/book/quote')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: { gap: Spacing.two },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.four,
  },
});
