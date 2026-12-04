"use client";

import { FormEvent, useState } from "react";

type InquiryFormProps = {
  /** Record id Airtable du lot sélectionné (optionnel). */
  selectedLotId?: string | null;
  /** Libellé affiché pour le lot choisi. */
  selectedLotLabel?: string | null;
};

type FormStatus =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success" }
  | { kind: "error"; message: string };

export default function InquiryForm({
  selectedLotId = null,
  selectedLotLabel = null,
}: InquiryFormProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [rgpdConsent, setRgpdConsent] = useState(false);
  const [status, setStatus] = useState<FormStatus>({ kind: "idle" });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!rgpdConsent) {
      setStatus({
        kind: "error",
        message: "Veuillez accepter le traitement de vos données (RGPD).",
      });
      return;
    }

    setStatus({ kind: "submitting" });

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
          message: message.trim() ? message : undefined,
          lotId: selectedLotId ?? undefined,
          rgpdConsent,
        }),
      });

      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setStatus({
          kind: "error",
          message:
            data.error ??
            "L’envoi a échoué. Merci de vérifier vos informations.",
        });
        return;
      }

      setFirstName("");
      setLastName("");
      setEmail("");
      setPhone("");
      setMessage("");
      setRgpdConsent(false);
      setStatus({ kind: "success" });
    } catch {
      setStatus({
        kind: "error",
        message: "Erreur réseau. Réessayez dans un instant.",
      });
    }
  }

  const disabled = status.kind === "submitting";

  return (
    <section aria-labelledby="inquiry-form-title" className="w-full">
      <h2
        id="inquiry-form-title"
        className="text-2xl font-semibold tracking-tight text-zinc-900"
      >
        Demande de contact
      </h2>
      <p className="mt-1 text-sm text-zinc-600">
        Un conseiller KALIMO vous recontactera rapidement.
      </p>

      {selectedLotLabel ? (
        <p className="mt-3 text-sm text-zinc-800">
          Lot sélectionné&nbsp;:{" "}
          <span className="font-medium">{selectedLotLabel}</span>
        </p>
      ) : (
        <p className="mt-3 text-sm text-zinc-500">
          Aucun lot sélectionné — la demande restera générale.
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="firstName"
              className="block text-sm font-medium text-zinc-800"
            >
              Prénom
            </label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              autoComplete="given-name"
              required
              disabled={disabled}
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              className="mt-1 w-full border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
            />
          </div>

          <div>
            <label
              htmlFor="lastName"
              className="block text-sm font-medium text-zinc-800"
            >
              Nom
            </label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              autoComplete="family-name"
              required
              disabled={disabled}
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              className="mt-1 w-full border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-zinc-800"
          >
            E-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={disabled}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
          />
        </div>

        <div>
          <label
            htmlFor="phone"
            className="block text-sm font-medium text-zinc-800"
          >
            Téléphone
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            disabled={disabled}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            className="mt-1 w-full border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
          />
        </div>

        <div>
          <label
            htmlFor="message"
            className="block text-sm font-medium text-zinc-800"
          >
            Message{" "}
            <span className="font-normal text-zinc-500">(optionnel)</span>
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            disabled={disabled}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            className="mt-1 w-full border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900"
          />
        </div>

        <div className="flex items-start gap-3">
          <input
            id="rgpdConsent"
            name="rgpdConsent"
            type="checkbox"
            checked={rgpdConsent}
            disabled={disabled}
            onChange={(event) => setRgpdConsent(event.target.checked)}
            className="mt-1 h-4 w-4 border-zinc-300"
          />
          <label htmlFor="rgpdConsent" className="text-sm text-zinc-700">
            J’accepte que KALIMO traite mes données personnelles pour me
            recontacter au sujet de Les Jardins de Vauban.
          </label>
        </div>

        {status.kind === "error" && (
          <p className="text-sm text-red-700" role="alert">
            {status.message}
          </p>
        )}

        {status.kind === "success" && (
          <p className="text-sm text-emerald-800" role="status">
            Merci — votre demande a bien été envoyée. Nous vous recontacterons
            bientôt.
          </p>
        )}

        <button
          type="submit"
          disabled={disabled}
          className="border border-zinc-900 bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status.kind === "submitting" ? "Envoi…" : "Envoyer ma demande"}
        </button>
      </form>
    </section>
  );
}
