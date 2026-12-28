import { NextResponse } from "next/server";
import { getAuthenticatedBarber } from "@/lib/auth/context";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const ctx = await getAuthenticatedBarber();
  if (!ctx.user || !ctx.barber) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  if (typeof body.bookingId !== "string" || !/^[0-9a-f-]{36}$/i.test(body.bookingId) || !["cash_app","venmo","cash"].includes(body.provider) || !Number.isSafeInteger(body.amountCents) || body.amountCents <= 0 || !Number.isSafeInteger(body.feeCents) || body.feeCents < 0 || body.feeCents > body.amountCents) return NextResponse.json({ error: "Check the payment details." }, { status: 400 });
  const admin = createAdminSupabaseClient();
  if (!admin) return NextResponse.json({ error: "Balance recording is unavailable." }, { status: 503 });
  const { data, error } = await admin.rpc("confirm_direct_balance", { p_booking_id: body.bookingId, p_barber_id: ctx.barber.id, p_provider: body.provider, p_expected_cents: body.amountCents, p_provider_fee_cents: body.feeCents });
  if (error) {
    if (error.code === "PGRST202" || error.code === "42883") return NextResponse.json({ error: "Balance recording is not set up yet. Contact CutFlow support." }, { status: 503 });
    return NextResponse.json({ error: error.code === "P0001" ? error.message : "Could not record payment. Review the balance before trying again." }, { status: 409 });
  }
  return NextResponse.json({ saved: true, alreadyPaid: Boolean(data?.alreadyPaid) });
}
