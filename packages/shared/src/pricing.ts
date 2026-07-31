// Fare pricing — the single source of truth for how a delivery is quoted.
// Tune the constants here; the customer app's quote screen and any server-side
// verification both call quoteFare(). Amounts are in kobo (1 NGN = 100 kobo),
// matching the integer money columns in the database.

import type { PackageSize } from "./types";

/** Flat base fare applied to every delivery. ₦500. */
export const BASE_FARE_KOBO = 50_000;

/** Per-kilometre rate applied to the pickup→dropoff straight-line distance. ₦100/km. */
export const PER_KM_KOBO = 10_000;

/** Multiplier applied to (base + distance) by package size. */
export const SIZE_MULTIPLIERS: Record<PackageSize, number> = {
  small: 1.0,
  medium: 1.3,
  large: 1.6,
};

/** Fares are rounded to the nearest ₦10 (1000 kobo) so quotes read cleanly. */
export const FARE_ROUNDING_KOBO = 1_000;

export interface LatLng {
  lat: number;
  lng: number;
}

export interface FareQuote {
  distanceKm: number;
  baseKobo: number;
  distanceKobo: number;
  sizeMultiplier: number;
  /** Final fare in kobo, rounded to FARE_ROUNDING_KOBO. */
  totalKobo: number;
}

const EARTH_RADIUS_KM = 6371;

const toRad = (deg: number): number => (deg * Math.PI) / 180;

/** Great-circle (haversine) distance between two coordinates, in kilometres. */
export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

const roundKobo = (kobo: number): number =>
  Math.round(kobo / FARE_ROUNDING_KOBO) * FARE_ROUNDING_KOBO;

export interface QuoteFareInput {
  pickup: LatLng;
  dropoff: LatLng;
  size: PackageSize;
}

/**
 * Quote a delivery fare: (base + per-km × distance) × size multiplier,
 * rounded to the nearest ₦10. Returns the full breakdown so the UI can show
 * it before charging (the "trust moment" in the plan).
 */
export function quoteFare({ pickup, dropoff, size }: QuoteFareInput): FareQuote {
  const distanceKm = haversineKm(pickup, dropoff);
  const distanceKobo = distanceKm * PER_KM_KOBO;
  const sizeMultiplier = SIZE_MULTIPLIERS[size];
  const totalKobo = roundKobo((BASE_FARE_KOBO + distanceKobo) * sizeMultiplier);

  return {
    distanceKm,
    baseKobo: BASE_FARE_KOBO,
    distanceKobo,
    sizeMultiplier,
    totalKobo,
  };
}

/** Format a kobo amount as Naira, e.g. 150000 → "₦1,500". */
export function formatNaira(kobo: number): string {
  const naira = kobo / 100;
  const rounded = Number.isInteger(naira) ? naira : Math.round(naira * 100) / 100;
  return `₦${rounded.toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;
}
