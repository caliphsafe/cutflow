import { NextResponse } from "next/server";
import { appUrl } from "@/lib/stripe";
export async function GET() { return NextResponse.redirect(`${appUrl()}/dashboard/connections`); }
