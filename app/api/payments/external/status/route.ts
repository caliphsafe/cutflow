import { NextResponse } from "next/server";
import { getCustomerPortalBooking } from "@/lib/customer-portal";
import { externalDepositState } from "@/lib/payments/external-status";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") || "";
  if (!token) return NextResponse.json({ error: "Payment link is invalid." }, { status: 400 });
  const data = await getCustomerPortalBooking(token);
  if (!data) return NextResponse.json({ error: "Payment link is invalid or expired." }, { status: 404 });
  const booking = data.booking;
  const state = externalDepositState(booking.status, booking.payment_status);
  return NextResponse.json({
    state,
    confirmed: state === "confirmed",
    status: booking.status,
    paymentStatus: booking.payment_status,
    bookingCode: booking.booking_code,
  }, { headers: { "Cache-Control": "private, no-store" } });
}
