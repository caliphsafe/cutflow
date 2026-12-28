import { NextResponse } from "next/server";
import { getCustomerPortalBooking } from "@/lib/customer-portal";
import { directAccountLink, isDirectProvider } from "@/lib/payments/direct-account";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const provider = body.paymentProvider;
  if (!isDirectProvider(provider)) return NextResponse.json({ error: "Choose Cash App or Venmo." }, { status: 400 });
  const token = typeof body.portalToken === "string" ? body.portalToken : "";
  if (!token) return NextResponse.json({ error: "Appointment access is required." }, { status: 403 });
  const data = await getCustomerPortalBooking(token);
  if (!data) return NextResponse.json({ error: "Appointment access link is invalid or expired." }, { status: 403 });
  const booking = data.booking;
  const barber = Array.isArray(booking.barber_profiles) ? booking.barber_profiles[0] : booking.barber_profiles;
  if (!["confirmed", "checked_in", "completed"].includes(booking.status) || booking.payment_status !== "deposit_paid" || !Number.isSafeInteger(booking.balance_cents) || booking.balance_cents <= 0 || barber?.allow_online_balance_payment === false) return NextResponse.json({ error: "This appointment does not have a payable balance." }, { status: 409 });
  const admin = createAdminSupabaseClient();
  if (!admin) return NextResponse.json({ error: "Payment is unavailable." }, { status: 503 });
  const { data: ready, error: readinessError } = await admin.rpc("direct_balance_recording_ready");
  if (readinessError || ready !== true) return NextResponse.json({ error: "Online balance payments are not available yet. Contact your barber." }, { status: 503 });
  const { data: pending, error } = await admin.from("payment_sessions").select("id").eq("booking_id", booking.id).eq("purpose", "service_balance").in("status", ["created", "pending"]).limit(1);
  if (error || pending?.length) return NextResponse.json({ error: "Contact your barber to review an existing balance payment before paying again." }, { status: 409 });
  const method = data.directMethods.find(m => m.provider === provider);
  const link = method && directAccountLink(provider, method.accountHandle, booking.balance_cents);
  if (!method || !link) return NextResponse.json({ error: "That payment method is unavailable." }, { status: 400 });
  return NextResponse.json({ ...link, provider, label: method.label, accountHandle: method.accountHandle, amountCents: booking.balance_cents, bookingCode: booking.booking_code + "-BAL" }, { headers: { "Cache-Control": "private, no-store" } });
}
