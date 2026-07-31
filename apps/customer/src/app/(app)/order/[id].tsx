import { formatNaira, type Delivery, type Payment } from '@lovely/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import {
  DELIVERY_PROGRESSION,
  DELIVERY_STATUS_LABELS,
  PACKAGE_SIZE_LABELS,
  PAYMENT_METHOD_LABELS,
} from '@/lib/delivery';
import { getSupabase } from '@/lib/supabase';
import { useTheme } from '@/hooks/use-theme';

export default function OrderScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const supabase = getSupabase();
      const [deliveryRes, paymentRes] = await Promise.all([
        supabase.from('deliveries').select('*').eq('id', id).single(),
        supabase.from('payments').select('*').eq('delivery_id', id).maybeSingle(),
      ]);
      if (!active) return;
      setDelivery(deliveryRes.data);
      setPayment(paymentRes.data);
      setLoading(false);
    };
    load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator />
      </Screen>
    );
  }

  if (!delivery) {
    return (
      <Screen footer={<Button title="Back to home" onPress={() => router.replace('/')} />}>
        <ThemedText type="subtitle">Order not found</ThemedText>
      </Screen>
    );
  }

  const currentStep = DELIVERY_PROGRESSION.indexOf(delivery.status);
  const isCancelled = delivery.status === 'cancelled';

  return (
    <Screen footer={<Button title="Back to home" onPress={() => router.replace('/')} />}>
      <View style={styles.header}>
        <ThemedText type="subtitle">{DELIVERY_STATUS_LABELS[delivery.status]}</ThemedText>
        {delivery.status === 'pending' ? (
          <View style={styles.pendingRow}>
            <ActivityIndicator />
            <ThemedText type="small" themeColor="textSecondary">
              We&apos;re matching you with a nearby rider.
            </ThemedText>
          </View>
        ) : null}
      </View>

      {!isCancelled ? (
        <View style={styles.progress}>
          {DELIVERY_PROGRESSION.map((status, index) => {
            const done = index <= currentStep;
            return (
              <View
                key={status}
                style={[
                  styles.progressDot,
                  { backgroundColor: done ? '#3c87f7' : theme.backgroundSelected },
                ]}
              />
            );
          })}
        </View>
      ) : null}

      <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
        <ThemedText type="smallBold">Pickup</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {delivery.pickup_line}
        </ThemedText>
        <View style={[styles.divider, { backgroundColor: theme.backgroundSelected }]} />
        <ThemedText type="smallBold">Dropoff</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {delivery.dropoff_line}
        </ThemedText>
      </View>

      <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
        <Row label="Package" value={PACKAGE_SIZE_LABELS[delivery.package_size]} />
        {payment ? <Row label="Payment" value={PAYMENT_METHOD_LABELS[payment.method]} /> : null}
        {delivery.fare_amount != null ? (
          <Row label="Fare" value={formatNaira(delivery.fare_amount)} strong />
        ) : null}
      </View>
    </Screen>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.row}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type={strong ? 'smallBold' : 'small'}>{value}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: Spacing.two },
  pendingRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  progress: { flexDirection: 'row', gap: Spacing.one },
  progressDot: { flex: 1, height: 6, borderRadius: 3 },
  card: { borderRadius: Spacing.three, padding: Spacing.three, gap: Spacing.two },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: Spacing.one },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
