import { PAYMENT_METHODS, formatNaira, quoteFare, type PaymentMethod } from '@lovely/shared';
import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Segmented } from '@/components/ui/segmented';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth';
import { useBookingDraft } from '@/contexts/booking-draft';
import { PAYMENT_METHOD_LABELS } from '@/lib/delivery';
import { createBooking } from '@/lib/create-booking';
import { useTheme } from '@/hooks/use-theme';

const METHOD_HINTS: Record<PaymentMethod, string> = {
  card: 'A hold is placed now and charged when your package is delivered.',
  transfer: 'A hold is placed now and charged when your package is delivered.',
  cash: 'Pay the rider in cash when your package arrives.',
};

export default function PaymentScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { session } = useAuth();
  const { draft, setMethod } = useBookingDraft();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!draft.pickup || !draft.dropoff) return <Redirect href="/book/pickup" />;

  const quote = quoteFare({
    pickup: { lat: draft.pickup.lat, lng: draft.pickup.lng },
    dropoff: { lat: draft.dropoff.lat, lng: draft.dropoff.lng },
    size: draft.size,
  });

  const methodOptions = PAYMENT_METHODS.map((method: PaymentMethod) => ({
    value: method,
    label: PAYMENT_METHOD_LABELS[method],
  }));

  const onConfirm = async () => {
    if (!session) return;
    setError(null);
    setSubmitting(true);
    try {
      const deliveryId = await createBooking({ draft, customerId: session.user.id });
      // Replace so Back doesn't return into the booking flow. Leaving the `book`
      // group unmounts BookingDraftProvider, so the draft is discarded for us.
      router.replace({ pathname: '/order/[id]', params: { id: deliveryId } });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not place your booking.');
      setSubmitting(false);
    }
  };

  return (
    <Screen
      footer={
        <>
          {error ? (
            <ThemedText type="small" style={styles.error}>
              {error}
            </ThemedText>
          ) : null}
          <Button
            title={`Confirm • ${formatNaira(quote.totalKobo)}`}
            onPress={onConfirm}
            loading={submitting}
          />
        </>
      }>
      <ThemedText type="smallBold">Payment method</ThemedText>
      <Segmented options={methodOptions} value={draft.method} onChange={setMethod} />
      <ThemedText type="small" themeColor="textSecondary">
        {METHOD_HINTS[draft.method]}
      </ThemedText>

      <View style={[styles.summary, { backgroundColor: theme.backgroundElement }]}>
        <View style={styles.row}>
          <ThemedText type="small" themeColor="textSecondary">
            Fare
          </ThemedText>
          <ThemedText type="smallBold">{formatNaira(quote.totalKobo)}</ThemedText>
        </View>
        <View style={styles.row}>
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={1} style={styles.flex}>
            To {draft.dropoff.line}
          </ThemedText>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { borderRadius: Spacing.three, padding: Spacing.three, gap: Spacing.two },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.two },
  flex: { flex: 1 },
  error: { color: '#e5484d' },
});
