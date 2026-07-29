// Initial data-model type stubs for the 8 core tables (see plan.md §2).
// These are hand-authored contracts; once Supabase tables exist in Phase 1,
// generated DB types can supersede or refine these.

import type {
  BikeStatus,
  DeliveryStatus,
  PackageSize,
  PaymentMethod,
  PaymentStatus,
  ShiftStatus,
} from "./enums";

/** ISO-8601 timestamp string, e.g. "2026-07-29T12:00:00Z". */
export type Timestamp = string;
export type UUID = string;

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Address {
  label?: string;
  line: string;
  point: GeoPoint;
  contactName?: string;
  contactPhone?: string;
  notes?: string;
}

export interface Customer {
  id: UUID;
  fullName: string;
  phone: string;
  email?: string;
  savedAddresses: Address[];
  createdAt: Timestamp;
}

export interface Rider {
  id: UUID;
  fullName: string;
  phone: string;
  photoUrl?: string;
  emergencyContact?: string;
  employmentStatus: "active" | "suspended" | "terminated";
  createdAt: Timestamp;
}

export interface Bike {
  id: UUID;
  plate: string;
  status: BikeStatus;
  lastMaintenanceAt?: Timestamp;
}

export interface Shift {
  id: UUID;
  riderId: UUID;
  bikeId: UUID;
  status: ShiftStatus;
  startedAt: Timestamp;
  endedAt?: Timestamp;
  startChecklistPassed?: boolean;
  endChecklistPassed?: boolean;
  cashCollectedTotal?: number;
}

export interface Delivery {
  id: UUID;
  customerId: UUID;
  riderId?: UUID;
  paymentId?: UUID;
  pickup: Address;
  dropoff: Address;
  packageSize: PackageSize;
  packagePhotoUrl?: string;
  status: DeliveryStatus;
  /** Timestamp recorded each time status changes, keyed by status. */
  statusTimestamps: Partial<Record<DeliveryStatus, Timestamp>>;
  proofOfDeliveryUrl?: string;
  createdAt: Timestamp;
}

export interface Payment {
  id: UUID;
  deliveryId: UUID;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number; // in kobo (minor units)
  currency: "NGN";
  createdAt: Timestamp;
}

export interface Message {
  id: UUID;
  deliveryId: UUID;
  sender: "customer" | "rider";
  text: string;
  createdAt: Timestamp;
}

export interface Rating {
  id: UUID;
  deliveryId: UUID;
  customerId: UUID;
  riderId: UUID;
  stars: 1 | 2 | 3 | 4 | 5;
  comment?: string;
  createdAt: Timestamp;
}
