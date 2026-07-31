// Run with: node --test (Node >= 22 strips the TS types natively).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  BASE_FARE_KOBO,
  formatNaira,
  haversineKm,
  quoteFare,
  SIZE_MULTIPLIERS,
} from './pricing.ts';

test('haversineKm is ~0 for identical points', () => {
  assert.equal(haversineKm({ lat: 6.45, lng: 3.4 }, { lat: 6.45, lng: 3.4 }), 0);
});

test('haversineKm matches a known Lagos distance (VI → Ikeja ~ 15km)', () => {
  const km = haversineKm({ lat: 6.4281, lng: 3.4219 }, { lat: 6.6018, lng: 3.3515 });
  assert.ok(km > 18 && km < 22, `expected ~20km, got ${km}`);
});

test('quoteFare on a zero-distance small package is just the base fare', () => {
  const q = quoteFare({
    pickup: { lat: 6.45, lng: 3.4 },
    dropoff: { lat: 6.45, lng: 3.4 },
    size: 'small',
  });
  assert.equal(q.distanceKm, 0);
  assert.equal(q.sizeMultiplier, SIZE_MULTIPLIERS.small);
  assert.equal(q.totalKobo, BASE_FARE_KOBO); // 50000 kobo = ₦500
});

test('quoteFare applies the size multiplier and rounds to the nearest ₦10', () => {
  const large = quoteFare({
    pickup: { lat: 6.45, lng: 3.4 },
    dropoff: { lat: 6.45, lng: 3.4 },
    size: 'large',
  });
  // base 50000 * 1.6 = 80000 kobo = ₦800
  assert.equal(large.totalKobo, 80_000);
  // Rounded to the nearest ₦10 (1000 kobo).
  assert.equal(large.totalKobo % 1000, 0);
});

test('quoteFare grows with distance', () => {
  const near = quoteFare({
    pickup: { lat: 6.45, lng: 3.4 },
    dropoff: { lat: 6.46, lng: 3.41 },
    size: 'medium',
  });
  const far = quoteFare({
    pickup: { lat: 6.45, lng: 3.4 },
    dropoff: { lat: 6.6, lng: 3.55 },
    size: 'medium',
  });
  assert.ok(far.totalKobo > near.totalKobo);
});

test('formatNaira renders kobo as Naira with grouping', () => {
  assert.equal(formatNaira(50_000), '₦500');
  assert.equal(formatNaira(150_000), '₦1,500');
});
