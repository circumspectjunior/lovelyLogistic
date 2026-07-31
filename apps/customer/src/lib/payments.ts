// Payment gateway seam.
//
// The plan uses a delivery-confirmed charging model: card/transfer bookings
// place an authorization *hold* now and are *captured* when the rider marks the
// delivery delivered (Phase 4). Real Paystack needs server-side calls +
// webhooks, and local Supabase runs with edge functions disabled — so for
// Phase 2 we mock the gateway behind this interface. Swapping in a real
// PaystackGateway later means implementing the same shape; no screen changes.

import type { PaymentMethod } from '@lovely/shared';

export interface HoldRequest {
  deliveryId: string;
  amountKobo: number;
  method: Extract<PaymentMethod, 'card' | 'transfer'>;
}

export interface HoldResult {
  /** Gateway authorization reference (stored/echoed; used to capture later). */
  reference: string;
}

export interface PaymentGateway {
  /** Place an authorization hold for the delivery's fare. */
  authorizeHold(req: HoldRequest): Promise<HoldResult>;
}

/**
 * Stand-in gateway that fakes a successful authorization after a short delay,
 * so the booking flow is fully exercisable without Paystack keys.
 */
export class MockPaystackGateway implements PaymentGateway {
  async authorizeHold(req: HoldRequest): Promise<HoldResult> {
    await new Promise((resolve) => setTimeout(resolve, 800));
    const rand = Math.random().toString(36).slice(2, 10);
    return { reference: `mock_${req.method}_${rand}` };
  }
}

export const paymentGateway: PaymentGateway = new MockPaystackGateway();
