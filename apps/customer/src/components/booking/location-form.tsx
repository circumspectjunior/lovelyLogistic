import type { CustomerAddress } from '@lovely/shared';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import type { BookingLocation } from '@/contexts/booking-draft';
import { useTheme } from '@/hooks/use-theme';

interface LocationFormProps {
  submitLabel: string;
  initial: BookingLocation | null;
  /** Optional saved addresses offered as one-tap fill (pickup step). */
  savedAddresses?: CustomerAddress[];
  onSubmit: (location: BookingLocation) => void;
}

const emptyLocation: BookingLocation = {
  line: '',
  lat: 0,
  lng: 0,
  contactName: '',
  contactPhone: '',
  notes: '',
};

// Placeholder for the deferred Google Places autocomplete: for now the customer
// types the address and its coordinates. Saved addresses fill both at once.
export function LocationForm({ submitLabel, initial, savedAddresses, onSubmit }: LocationFormProps) {
  const theme = useTheme();
  const [line, setLine] = useState(initial?.line ?? '');
  const [lat, setLat] = useState(initial ? String(initial.lat) : '');
  const [lng, setLng] = useState(initial ? String(initial.lng) : '');
  const [contactName, setContactName] = useState(initial?.contactName ?? '');
  const [contactPhone, setContactPhone] = useState(initial?.contactPhone ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [error, setError] = useState<string | null>(null);

  const fillFromSaved = (a: CustomerAddress) => {
    setLine(a.line);
    setLat(String(a.lat));
    setLng(String(a.lng));
    setContactName(a.contact_name ?? '');
    setContactPhone(a.contact_phone ?? '');
    setNotes(a.notes ?? '');
    setError(null);
  };

  const onNext = () => {
    setError(null);
    const latNum = Number(lat);
    const lngNum = Number(lng);

    if (!line.trim()) {
      setError('Enter the address.');
      return;
    }
    if (!lat.trim() || !lng.trim() || Number.isNaN(latNum) || Number.isNaN(lngNum)) {
      setError('Enter valid latitude and longitude.');
      return;
    }
    if (latNum < -90 || latNum > 90 || lngNum < -180 || lngNum > 180) {
      setError('Coordinates are out of range.');
      return;
    }

    onSubmit({
      line: line.trim(),
      lat: latNum,
      lng: lngNum,
      contactName: contactName.trim(),
      contactPhone: contactPhone.trim(),
      notes: notes.trim(),
    });
  };

  return (
    <View style={styles.container}>
      {savedAddresses && savedAddresses.length > 0 ? (
        <View style={styles.saved}>
          <ThemedText type="small" themeColor="textSecondary">
            Use a saved address
          </ThemedText>
          <View style={styles.chips}>
            {savedAddresses.map((a) => (
              <Pressable
                key={a.id}
                accessibilityRole="button"
                onPress={() => fillFromSaved(a)}
                style={[styles.chip, { backgroundColor: theme.backgroundElement }]}>
                <ThemedText type="small">{a.label ?? a.line}</ThemedText>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      <TextField
        label="Address"
        value={line}
        onChangeText={setLine}
        placeholder="12 Adeola Odeku St, Victoria Island"
      />
      <View style={styles.coordRow}>
        <View style={styles.flex}>
          <TextField
            label="Latitude"
            value={lat}
            onChangeText={setLat}
            keyboardType="numbers-and-punctuation"
            placeholder="6.4281"
          />
        </View>
        <View style={styles.flex}>
          <TextField
            label="Longitude"
            value={lng}
            onChangeText={setLng}
            keyboardType="numbers-and-punctuation"
            placeholder="3.4219"
          />
        </View>
      </View>
      <TextField
        label="Contact name"
        value={contactName}
        onChangeText={setContactName}
        placeholder="Who to reach at this stop"
      />
      <TextField
        label="Contact phone"
        value={contactPhone}
        onChangeText={setContactPhone}
        keyboardType="phone-pad"
        placeholder="0803 000 0000"
      />
      <TextField
        label="Notes (optional)"
        value={notes}
        onChangeText={setNotes}
        placeholder="Gate code, landmark, instructions"
        multiline
      />

      {error ? (
        <ThemedText type="small" style={styles.error}>
          {error}
        </ThemedText>
      ) : null}

      <Button title={submitLabel} onPress={onNext} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.three, width: '100%' },
  saved: { gap: Spacing.one },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.four,
  },
  coordRow: { flexDirection: 'row', gap: Spacing.two },
  flex: { flex: 1 },
  error: { color: '#e5484d' },
});
