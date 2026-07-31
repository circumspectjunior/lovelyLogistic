import { Redirect, useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { LocationForm } from '@/components/booking/location-form';
import { Screen } from '@/components/ui/screen';
import { useBookingDraft } from '@/contexts/booking-draft';

export default function DropoffScreen() {
  const router = useRouter();
  const { draft, setDropoff } = useBookingDraft();

  // Guard against deep-linking straight into the middle of the flow.
  if (!draft.pickup) return <Redirect href="/book/pickup" />;

  return (
    <Screen>
      <ThemedText type="small" themeColor="textSecondary">
        Where is the package going?
      </ThemedText>
      <LocationForm
        submitLabel="Continue to package"
        initial={draft.dropoff}
        onSubmit={(location) => {
          setDropoff(location);
          router.push('/book/details');
        }}
      />
    </Screen>
  );
}
