// Runtime enum values, re-exported from the generated schema Constants so they
// never drift from the database. Use these for iterating/validating; use the
// type aliases in types.ts (DeliveryStatus, etc.) for typing.

import { Constants } from "./database.types";

const E = Constants.public.Enums;

export const BIKE_STATUSES = E.bike_status;
export const DELIVERY_STATUSES = E.delivery_status;
export const MESSAGE_SENDERS = E.message_sender;
export const PACKAGE_SIZES = E.package_size;
export const PAYMENT_METHODS = E.payment_method;
export const PAYMENT_STATUSES = E.payment_status;
export const RIDER_EMPLOYMENT_STATUSES = E.rider_employment_status;
export const SHIFT_STATUSES = E.shift_status;
