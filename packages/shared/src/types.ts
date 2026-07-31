// App-facing type aliases derived from the generated database schema.
// The DB (database.types.ts) is the single source of truth; these give
// friendly names for the row and enum types the apps work with.

import type { Enums, Tables } from "./database.types";

export type UUID = string;
/** ISO-8601 timestamp string, e.g. "2026-07-29T12:00:00Z". */
export type Timestamp = string;

// --- Row types (one per table) ---
export type Admin = Tables<"admins">;
export type Bike = Tables<"bikes">;
export type Customer = Tables<"customers">;
export type CustomerAddress = Tables<"customer_addresses">;
export type Delivery = Tables<"deliveries">;
export type DeliveryStatusEvent = Tables<"delivery_status_events">;
export type Message = Tables<"messages">;
export type Payment = Tables<"payments">;
export type Rating = Tables<"ratings">;
export type Rider = Tables<"riders">;
export type Shift = Tables<"shifts">;

// --- Enum unions ---
export type BikeStatus = Enums<"bike_status">;
export type DeliveryStatus = Enums<"delivery_status">;
export type MessageSender = Enums<"message_sender">;
export type PackageSize = Enums<"package_size">;
export type PaymentMethod = Enums<"payment_method">;
export type PaymentStatus = Enums<"payment_status">;
export type RiderEmploymentStatus = Enums<"rider_employment_status">;
export type ShiftStatus = Enums<"shift_status">;
