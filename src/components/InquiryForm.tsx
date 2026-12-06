"use client";

import { useState } from "react";
import type { Lot } from "@/types/real-estate";

type Feedback = { kind: "success" | "error"; text: string } | null;

const inputClass = "w-full rounded border border-zinc-300 px-3 py-2 text-sm";

export default function InquiryForm({ selectedLot }: { selectedLot?: Lot | null }) {
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    setSending(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: data.get("firstName"),
          lastName: data.get("lastName"),
          email: data.get("email"),
          phone: data.get("phone"),
          message: data.get("message"),
          lotId: selectedLot?.id,
          rgpdConsent: consent,
        }),
      });
      const result = await res.json();

      if (!res.ok) {
        setFeedback({ kind: "error", text: result.error ?? "Une erreur est survenue." });
        return;
      }
      form.reset();
      setConsent(false);
      setFeedback({ kind: "success", text: "Merci ! Nous vous recontacterons rapidement." });
    } catch {
      setFeedback({ kind: "error", text: "Connexion impossible. Réessayez plus tard." });
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3" aria-label="Demande d'information">
      <p className="text-sm text-zinc-600">
        {selectedLot
          ? `Lot sélectionné : ${selectedLot.reference} (${selectedLot.type})`
          : "Aucun lot sélectionné (facultatif)."}
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <input name="firstName" placeholder="Prénom" required autoComplete="given-name" className={inputClass} />
        <input name="lastName" placeholder="Nom" required autoComplete="family-name" className={inputClass} />
      </div>
      <input name="email" type="email" placeholder="E-mail" required autoComplete="email" className={inputClass} />
      <input name="phone" type="tel" placeholder="Téléphone" required autoComplete="tel" className={inputClass} />
      <textarea name="message" placeholder="Votre message" rows={4} maxLength={2000} className={inputClass} />

      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          required
          className="mt-1"
        />
        <span>
          J&apos;accepte que mes données soient utilisées par KALIMO Promotion pour traiter ma
          demande et me recontacter.
        </span>
      </label>

      <button
        type="submit"
        disabled={!consent || sending}
        className="rounded bg-zinc-900 px-5 py-2 text-sm text-white disabled:opacity-50"
      >
        {sending ? "Envoi…" : "Envoyer"}
      </button>

      {feedback && (
        <p
          role="status"
          className={`text-sm ${feedback.kind === "success" ? "text-green-700" : "text-red-700"}`}
        >
          {feedback.text}
        </p>
      )}
    </form>
  );
}
