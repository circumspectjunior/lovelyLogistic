import type { PackageSize, PaymentMethod } from '@lovely/shared';
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

/** One endpoint of a delivery — mirrors the pickup_*/dropoff_* snapshot columns. */
export interface BookingLocation {
  line: string;
  lat: number;
  lng: number;
  contactName: string;
  contactPhone: string;
  notes: string;
}

export interface BookingDraft {
  pickup: BookingLocation | null;
  dropoff: BookingLocation | null;
  size: PackageSize;
  /** ISO timestamp for a scheduled delivery, or null for "deliver now". */
  scheduledFor: string | null;
  method: PaymentMethod;
}

const emptyDraft: BookingDraft = {
  pickup: null,
  dropoff: null,
  size: 'medium',
  scheduledFor: null,
  method: 'card',
};

interface BookingDraftContextValue {
  draft: BookingDraft;
  setPickup: (location: BookingLocation) => void;
  setDropoff: (location: BookingLocation) => void;
  setSize: (size: PackageSize) => void;
  setScheduledFor: (iso: string | null) => void;
  setMethod: (method: PaymentMethod) => void;
  reset: () => void;
}

const BookingDraftContext = createContext<BookingDraftContextValue | undefined>(undefined);

export function BookingDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<BookingDraft>(emptyDraft);

  const value = useMemo<BookingDraftContextValue>(
    () => ({
      draft,
      setPickup: (pickup) => setDraft((d) => ({ ...d, pickup })),
      setDropoff: (dropoff) => setDraft((d) => ({ ...d, dropoff })),
      setSize: (size) => setDraft((d) => ({ ...d, size })),
      setScheduledFor: (scheduledFor) => setDraft((d) => ({ ...d, scheduledFor })),
      setMethod: (method) => setDraft((d) => ({ ...d, method })),
      reset: () => setDraft(emptyDraft),
    }),
    [draft],
  );

  return <BookingDraftContext.Provider value={value}>{children}</BookingDraftContext.Provider>;
}

export function useBookingDraft(): BookingDraftContextValue {
  const ctx = useContext(BookingDraftContext);
  if (!ctx) throw new Error('useBookingDraft must be used within a BookingDraftProvider');
  return ctx;
}
