import { NextResponse } from "next/server";
import { fetchLotsFromAirtable } from "@/lib/airtable";

export async function GET() {
  try {
    const lots = await fetchLotsFromAirtable();
    return NextResponse.json({ lots });
  } catch {
    return NextResponse.json(
      { error: "Impossible de charger les lots." },
      { status: 502 },
    );
  }
}
