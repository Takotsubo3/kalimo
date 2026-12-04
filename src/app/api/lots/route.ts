import { NextResponse } from "next/server";
import { fetchLotsFromAirtable } from "@/lib/airtable";

export async function GET() {
  try {
    const lots = await fetchLotsFromAirtable();
    return NextResponse.json({ lots });
  } catch (error) {
    // Messages thrown by airtable.ts are safe (no prospect PII).
    const message =
      error instanceof Error
        ? error.message
        : "Impossible de charger les lots.";

    console.error("[api/lots]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
