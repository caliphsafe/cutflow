import { NextResponse } from "next/server";
export async function POST() { return NextResponse.json({ error: "New appointment payments use Cash App or Venmo." }, { status: 410 }); }
