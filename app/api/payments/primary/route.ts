import { NextResponse } from "next/server";
export async function POST() { return NextResponse.json({ error: "Manage your Cash App and Venmo accounts in Payment methods." }, { status: 410 }); }
