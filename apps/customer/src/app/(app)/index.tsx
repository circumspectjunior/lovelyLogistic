import { formatNaira, type CustomerAddress, type Delivery } from '@lovely/shared';
import { Link, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth';
import { DELIVERY_STATUS_LABELS } from '@/lib/delivery';
import { getSupabase } from '@/lib/supabase';
import { useTheme } from '@/hooks/use-theme';

export default function HomeScreen() {
  const router = useRouter();
  const { signOut } = useAuth();
  const theme = useTheme();
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [recent, setRecent] = useState<Delivery[]>([]);

  // Refetch whenever the screen regains focus (e.g. after booking).
  useFocusEffect(
    useCallback(() => {
      let active = true;
      const load = async () => {
        const supabase = getSupabase();
        const [addr, deliveries] = await Promise.all([
          supabase
            .from('customer_addresses')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(3),
          supabase
            .from('deliveries')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(3),
        ]);
        if (!active) return;
        if (addr.data) setAddresses(addr.data);
        if (deliveries.data) setRecent(deliveries.data);
      };
      load();
      return () => {
        active = false;
      };
    }, []),
  );

  return (
    <Screen>
      <View style={styles.topBar}>
        <ThemedText type="subtitle">Lovely Logistics</ThemedText>
        <Pressable accessibilityRole="button" onPress={() => signOut()}>
          <ThemedText type="link" themeColor="textSecondary">
            Sign out
          </ThemedText>
        </Pressable>
      </View>

      <Button title="New delivery" onPress={() => router.push('/book/pickup')} />

      {addresses.length > 0 ? (
        <View style={styles.section}>
          <ThemedText type="smallBold">Recent addresses</ThemedText>
          {addresses.map((a) => (
            <Pressable
              key={a.id}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/book/pickup', params: { addressId: a.id } })}
              style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText type="smallBold">{a.label ?? 'Saved address'}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
                {a.line}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      ) : null}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <ThemedText type="smallBold">Recent orders</ThemedText>
          {recent.length > 0 ? (
            <Link href="/orders">
              <ThemedText type="linkPrimary">See all</ThemedText>
            </Link>
          ) : null}
        </View>

        {recent.length === 0 ? (
          <ThemedText type="small" themeColor="textSecondary">
            No deliveries yet. Book your first one above.
          </ThemedText>
        ) : (
          recent.map((d) => (
            <Pressable
              key={d.id}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/order/[id]', params: { id: d.id } })}
              style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
              <View style={styles.cardRow}>
                <ThemedText type="smallBold" numberOfLines={1} style={styles.flex}>
                  {d.dropoff_line}
                </ThemedText>
                {d.fare_amount != null ? (
                  <ThemedText type="smallBold">{formatNaira(d.fare_amount)}</ThemedText>
                ) : null}
              </View>
              <ThemedText type="small" themeColor="textSecondary">
                {DELIVERY_STATUS_LABELS[d.status]}
              </ThemedText>
            </Pressable>
          ))
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  section: { gap: Spacing.two, marginTop: Spacing.two },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  card: {
    borderRadius: Spacing.two,
    padding: Spacing.three,
    gap: Spacing.half,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
});
