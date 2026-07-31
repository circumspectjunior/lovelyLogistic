import { formatNaira, quoteFare } from '@lovely/shared';
import { Redirect, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useBookingDraft } from '@/contexts/booking-draft';
import { PACKAGE_SIZE_LABELS } from '@/lib/delivery';
import { useTheme } from '@/hooks/use-theme';

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.row}>
      <ThemedText type={strong ? 'smallBold' : 'small'} themeColor={strong ? 'text' : 'textSecondary'}>
        {label}
      </ThemedText>
      <ThemedText type={strong ? 'smallBold' : 'small'}>{value}</ThemedText>
    </View>
  );
}

export default function QuoteScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { draft } = useBookingDraft();

  if (!draft.pickup || !draft.dropoff) return <Redirect href="/book/pickup" />;

  const quote = quoteFare({
    pickup: { lat: draft.pickup.lat, lng: draft.pickup.lng },
    dropoff: { lat: draft.dropoff.lat, lng: draft.dropoff.lng },
    size: draft.size,
  });

  return (
    <Screen
      footer={<Button title="Choose payment" onPress={() => router.push('/book/payment')} />}>
      <ThemedText type="small" themeColor="textSecondary">
        Here&apos;s your fare before you pay — no surprises.
      </ThemedText>

      <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
        <Row label="Base fare" value={formatNaira(quote.baseKobo)} />
        <Row
          label={`Distance (${quote.distanceKm.toFixed(1)} km)`}
          value={formatNaira(Math.round(quote.distanceKobo))}
        />
        <Row
          label={`${PACKAGE_SIZE_LABELS[draft.size]} package (×${quote.sizeMultiplier})`}
          value={draft.size === 'small' ? '—' : 'included'}
        />
        <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />
        <Row label="Total" value={formatNaira(quote.totalKobo)} strong />
      </View>

      <ThemedText type="small" themeColor="textSecondary">
        Distance is estimated from the pickup and dropoff coordinates.
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: Spacing.three, padding: Spacing.four, gap: Spacing.three },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: Spacing.one },
});
