import { NextResponse } from "next/server";
import { hashToken } from "@/lib/security/encryption";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { externalPaymentState } from "@/lib/payments/external-payment-state";

const headers = { "Cache-Control": "private, no-store" };
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") || "";
  if (!token) return NextResponse.json({ error: "Payment link is invalid." }, { status: 400, headers });
  const admin = createAdminSupabaseClient();
  if (!admin) return NextResponse.json({ error: "Payment status is temporarily unavailable." }, { status: 503, headers });
  const { data: tokenRow, error: tokenError } = await admin.from("customer_portal_tokens").select("booking_id,expires_at,revoked_at").eq("token_hash", hashToken(token)).maybeSingle();
  if (tokenError) return NextResponse.json({ error: "Payment status is temporarily unavailable." }, { status: 503, headers });
  if (!tokenRow || tokenRow.revoked_at || !(Date.parse(tokenRow.expires_at) > Date.now())) return NextResponse.json({ error: "Payment link is invalid or expired." }, { status: 404, headers });
  const [bookingResult, intentResult] = await Promise.all([
    admin.from("bookings").select("booking_code,status,payment_status,deposit_expires_at").eq("id", tokenRow.booking_id).maybeSingle(),
    admin.from("external_payment_intents").select("status,expires_at").eq("booking_id", tokenRow.booking_id).maybeSingle(),
  ]);
  if (bookingResult.error || intentResult.error) return NextResponse.json({ error: "Payment status is temporarily unavailable." }, { status: 503, headers });
  const booking = bookingResult.data;
  const intent = intentResult.data;
  if (!booking || !intent) return NextResponse.json({ error: "Payment link is invalid or expired." }, { status: 404, headers });
  const state = externalPaymentState({ bookingStatus: booking.status, paymentStatus: booking.payment_status, bookingExpiresAt: booking.deposit_expires_at, intentStatus: intent.status, intentExpiresAt: intent.expires_at });
  return NextResponse.json({ state, confirmed: state === "confirmed", status: booking.status, paymentStatus: booking.payment_status, bookingCode: booking.booking_code }, { headers });
}
