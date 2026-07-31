import { formatNaira, type Delivery } from '@lovely/shared';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { DELIVERY_STATUS_LABELS } from '@/lib/delivery';
import { getSupabase } from '@/lib/supabase';
import { useTheme } from '@/hooks/use-theme';

export default function OrdersScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [orders, setOrders] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getSupabase()
      .from('deliveries')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        if (data) setOrders(data);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator />
      </Screen>
    );
  }

  return (
    <Screen>
      {orders.length === 0 ? (
        <ThemedText type="small" themeColor="textSecondary">
          You haven&apos;t booked any deliveries yet.
        </ThemedText>
      ) : (
        orders.map((d) => (
          <Pressable
            key={d.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/order/[id]', params: { id: d.id } })}
            style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
            <View style={styles.row}>
              <ThemedText type="smallBold" numberOfLines={1} style={styles.flex}>
                {d.dropoff_line}
              </ThemedText>
              {d.fare_amount != null ? (
                <ThemedText type="smallBold">{formatNaira(d.fare_amount)}</ThemedText>
              ) : null}
            </View>
            <ThemedText type="small" themeColor="textSecondary">
              {DELIVERY_STATUS_LABELS[d.status]} ·{' '}
              {new Date(d.created_at).toLocaleDateString('en-NG', {
                day: 'numeric',
                month: 'short',
              })}
            </ThemedText>
          </Pressable>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: Spacing.two, padding: Spacing.three, gap: Spacing.half },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
});
