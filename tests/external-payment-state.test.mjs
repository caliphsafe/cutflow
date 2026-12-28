import test from "node:test";
import assert from "node:assert/strict";
import { externalPaymentState } from "../lib/payments/external-payment-state.ts";
import { directPaymentLink } from "../lib/payments/direct-payment-link.ts";

const now = Date.parse("2026-12-27T18:00:00Z");
const future = "2026-12-27T18:20:00Z";
const past = "2026-12-27T17:59:59Z";
const state = (overrides = {}) => externalPaymentState({ bookingStatus: "pending_deposit", paymentStatus: "deposit_due", bookingExpiresAt: future, intentStatus: "pending", intentExpiresAt: future, now, ...overrides });
test("valid reservation is pending", () => assert.equal(state(), "pending"));
test("confirmation requires matching paid records and active booking", () => {
  for (const bookingStatus of ["confirmed", "checked_in", "completed"]) for (const paymentStatus of ["deposit_paid", "paid"]) {
    assert.equal(state({ bookingStatus, paymentStatus, intentStatus: "paid", bookingExpiresAt: past, intentExpiresAt: past }), "confirmed");
  }
});
test("unpaid confirmed booking is not payment confirmation", () => assert.equal(state({ bookingStatus: "confirmed" }), "review"));
test("inconsistent paid records require review", () => {
  assert.equal(state({ bookingStatus: "confirmed", paymentStatus: "deposit_paid" }), "review");
  assert.equal(state({ paymentStatus: "deposit_paid", intentStatus: "paid" }), "review");
});
test("cancelled or no-show never indicates confirmation", () => {
  for (const bookingStatus of ["cancelled", "no_show"]) assert.equal(state({ bookingStatus, paymentStatus: "paid", intentStatus: "paid" }), "cancelled");
  assert.equal(state({ bookingStatus: "confirmed", paymentStatus: "paid", intentStatus: "cancelled" }), "cancelled");
});
test("expired hold or intent cannot request another payment", () => {
  assert.equal(state({ bookingExpiresAt: past }), "expired");
  assert.equal(state({ intentExpiresAt: past }), "expired");
  assert.equal(state({ intentStatus: "expired" }), "expired");
  assert.equal(state({ bookingExpiresAt: new Date(now).toISOString() }), "expired");
});
test("missing or malformed expiry requires review", () => {
  assert.equal(state({ bookingExpiresAt: null }), "review");
  assert.equal(state({ intentExpiresAt: "invalid" }), "review");
});
test("receipt under review and refunds do not display confirmation", () => {
  assert.equal(state({ intentStatus: "needs_review" }), "review");
  for (const paymentStatus of ["refunded", "partially_refunded"]) assert.equal(state({ bookingStatus: "confirmed", paymentStatus, intentStatus: "paid" }), "review");
});
test("Cash App amount and recipient prefill is preserved", () => assert.deepEqual(directPaymentLink({ provider: "cash_app", accountHandle: "$BarberTest", paymentUrl: "", amountCents: 1250 }), { url: "https://cash.app/$BarberTest/12.50", prefillsAmount: true }));
test("Venmo official profile link remains unchanged", () => assert.deepEqual(directPaymentLink({ provider: "venmo", accountHandle: "barber", paymentUrl: "https://venmo.com/u/barber", amountCents: 1250 }), { url: "https://venmo.com/u/barber", prefillsAmount: false }));
