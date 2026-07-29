// Shared enums for the Lovely Logistics data model.
// Kept as string-literal unions so they serialize cleanly to/from Postgres.

export const DELIVERY_STATUSES = [
  "pending", // created, not yet matched to a rider
  "assigned", // a rider accepted the job
  "heading_to_pickup",
  "picked_up",
  "in_transit",
  "delivered",
  "cancelled",
] as const;
export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number];

export const PAYMENT_METHODS = ["card", "transfer", "cash"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

// Delivery-confirmed charging model: hold at booking, capture on delivery.
export const PAYMENT_STATUSES = ["hold", "captured", "refunded", "failed"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const BIKE_STATUSES = ["available", "in_use", "maintenance", "broken"] as const;
export type BikeStatus = (typeof BIKE_STATUSES)[number];

export const SHIFT_STATUSES = ["active", "ended"] as const;
export type ShiftStatus = (typeof SHIFT_STATUSES)[number];

export const PACKAGE_SIZES = ["small", "medium", "large"] as const;
export type PackageSize = (typeof PACKAGE_SIZES)[number];
