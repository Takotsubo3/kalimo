import { NextResponse } from "next/server";
import { createInquiryInAirtable } from "@/lib/airtable";
import type { InquiryInput } from "@/types/real-estate";

type InquiryBody = {
  firstName?: unknown;
  lastName?: unknown;
  email?: unknown;
  phone?: unknown;
  message?: unknown;
  lotId?: unknown;
  rgpdConsent?: unknown;
};

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateBody(
  body: InquiryBody,
): { ok: true; inquiry: InquiryInput } | { ok: false; error: string } {
  if (body.rgpdConsent !== true) {
    return {
      ok: false,
      error: "Le consentement RGPD est obligatoire pour envoyer la demande.",
    };
  }

  if (!isNonEmptyString(body.firstName)) {
    return { ok: false, error: "Le prénom est requis." };
  }

  if (!isNonEmptyString(body.lastName)) {
    return { ok: false, error: "Le nom est requis." };
  }

  if (!isNonEmptyString(body.email) || !isValidEmail(body.email.trim())) {
    return { ok: false, error: "Une adresse e-mail valide est requise." };
  }

  if (!isNonEmptyString(body.phone)) {
    return { ok: false, error: "Le numéro de téléphone est requis." };
  }

  if (
    body.message !== undefined &&
    body.message !== null &&
    typeof body.message !== "string"
  ) {
    return { ok: false, error: "Le message doit être un texte." };
  }

  if (
    body.lotId !== undefined &&
    body.lotId !== null &&
    typeof body.lotId !== "string"
  ) {
    return { ok: false, error: "Identifiant de lot invalide." };
  }

  const inquiry: InquiryInput = {
    firstName: body.firstName.trim(),
    lastName: body.lastName.trim(),
    email: body.email.trim(),
    phone: body.phone.trim(),
    consent: true,
  };

  if (typeof body.message === "string" && body.message.trim()) {
    inquiry.message = body.message.trim();
  }

  if (typeof body.lotId === "string" && body.lotId.trim()) {
    inquiry.lotId = body.lotId.trim();
  }

  return { ok: true, inquiry };
}

export async function POST(request: Request) {
  let body: InquiryBody;

  try {
    body = (await request.json()) as InquiryBody;
  } catch {
    return NextResponse.json(
      { error: "Corps de requête invalide." },
      { status: 400 },
    );
  }

  const result = validateBody(body);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  try {
    const created = await createInquiryInAirtable(result.inquiry);
    return NextResponse.json({ id: created.id }, { status: 201 });
  } catch (error) {
    // Messages airtable.ts only — never echo prospect fields.
    const message =
      error instanceof Error
        ? error.message
        : "Impossible d’enregistrer la demande pour le moment.";

    console.error("[api/inquiries]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
