import { NextResponse } from "next/server";
import { createInquiryInAirtable } from "@/lib/airtable";
import type { InquiryInput } from "@/types/real-estate";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9 ().-]{6,20}$/;
const RECORD_ID_RE = /^rec[A-Za-z0-9]{14}$/;

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function fail(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail("Requête invalide.");
  }

  if (body.rgpdConsent !== true) {
    return fail("Le consentement RGPD est obligatoire.");
  }

  const input: InquiryInput = {
    firstName: text(body.firstName, 100),
    lastName: text(body.lastName, 100),
    email: text(body.email, 200),
    phone: text(body.phone, 30),
    message: text(body.message, 2000),
    lotId: text(body.lotId, 30) || undefined,
    rgpdConsent: true,
    source: "site web",
  };

  if (!input.firstName || !input.lastName) {
    return fail("Le prénom et le nom sont obligatoires.");
  }
  if (!EMAIL_RE.test(input.email)) {
    return fail("L'adresse e-mail est invalide.");
  }
  if (!PHONE_RE.test(input.phone)) {
    return fail("Le numéro de téléphone est invalide.");
  }
  if (input.lotId && !RECORD_ID_RE.test(input.lotId)) {
    return fail("Lot invalide.");
  }

  try {
    await createInquiryInAirtable(input);
  } catch {
    return fail("Envoi impossible pour le moment. Réessayez plus tard.", 502);
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
