import type { DeliveryStatus, PackageSize, PaymentMethod } from '@lovely/shared';

/** Customer-facing copy for each delivery status. */
export const DELIVERY_STATUS_LABELS: Record<DeliveryStatus, string> = {
  pending: 'Finding your rider',
  assigned: 'Rider assigned',
  heading_to_pickup: 'Heading to pickup',
  picked_up: 'Picked up',
  in_transit: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const PACKAGE_SIZE_LABELS: Record<PackageSize, string> = {
  small: 'Small',
  medium: 'Medium',
  large: 'Large',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  card: 'Card',
  transfer: 'Bank transfer',
  cash: 'Cash on delivery',
};

/** Ordered progression a customer sees (excludes the terminal 'cancelled'). */
export const DELIVERY_PROGRESSION: DeliveryStatus[] = [
  'pending',
  'assigned',
  'heading_to_pickup',
  'picked_up',
  'in_transit',
  'delivered',
];
