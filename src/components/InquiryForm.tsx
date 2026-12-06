"use client";

import { useState } from "react";
import type { Lot } from "@/types/real-estate";

type Feedback = { kind: "success" | "error"; text: string } | null;

interface InquiryFormProps {
  selectedLot?: Lot | null;
  onClearLot?: () => void;
}

const labelClass = "mb-1 block text-sm font-medium text-stone-900";
const inputClass =
  "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm placeholder:text-stone-400 focus:border-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-900/25";

export default function InquiryForm({ selectedLot, onClearLot }: InquiryFormProps) {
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
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-stone-200 bg-stone-50 p-6 sm:p-8"
      aria-label="Demande d'information"
    >
      <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-stone-600">
        {selectedLot ? (
          <>
            <span>Lot sélectionné :</span>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 font-medium text-emerald-800">
              {selectedLot.reference} · {selectedLot.type}
            </span>
            <button
              type="button"
              onClick={onClearLot}
              className="text-emerald-900 underline hover:no-underline"
            >
              Retirer
            </button>
          </>
        ) : (
          <span>Aucun lot sélectionné (facultatif).</span>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="firstName" className={labelClass}>
            Prénom
          </label>
          <input id="firstName" name="firstName" required autoComplete="given-name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="lastName" className={labelClass}>
            Nom
          </label>
          <input id="lastName" name="lastName" required autoComplete="family-name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            E-mail
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>
            Téléphone
          </label>
          <input id="phone" name="phone" type="tel" required autoComplete="tel" className={inputClass} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="message" className={labelClass}>
            Message <span className="font-normal text-stone-500">(facultatif)</span>
          </label>
          <textarea id="message" name="message" rows={4} maxLength={2000} className={inputClass} />
        </div>
      </div>

      <label className="mt-6 flex items-start gap-3 text-sm text-stone-600">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          required
          className="mt-0.5 h-4 w-4 accent-emerald-900"
        />
        <span>
          J&apos;accepte que KALIMO Promotion utilise mes données pour traiter ma demande et me
          recontacter. Je peux demander leur accès, rectification ou suppression à tout moment.
        </span>
      </label>

      <button
        type="submit"
        disabled={!consent || sending}
        className="mt-6 rounded-md bg-emerald-900 px-6 py-3 text-sm font-medium text-white hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {sending ? "Envoi…" : "Envoyer ma demande"}
      </button>

      <p
        role="status"
        className={`mt-4 min-h-5 text-sm ${
          feedback?.kind === "success" ? "text-emerald-800" : "text-red-700"
        }`}
      >
        {feedback?.text}
      </p>
    </form>
  );
}
