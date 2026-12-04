import type { InquiryInput, Lot, LotStatus, LotType } from "@/types/real-estate";

const AIRTABLE_API = "https://api.airtable.com/v0";

type AirtableRecord<TFields> = {
  id: string;
  fields: TFields;
};

type AirtableListResponse<TFields> = {
  records: AirtableRecord<TFields>[];
  offset?: string;
};

/** Champs bruts possibles de la table Lots (noms Airtable). */
type LotFields = Record<string, unknown>;

/** Trim + strip wrapping quotes (common Windows/.env copy-paste issues). */
function readEnv(name: string): string | undefined {
  const raw = process.env[name];
  if (raw === undefined) return undefined;
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function getConfig() {
  const token = readEnv("AIRTABLE_API_TOKEN");
  const baseId = readEnv("AIRTABLE_BASE_ID");
  // Prefer table id (stable) over display name ("Lots ").
  const lotsTable = readEnv("AIRTABLE_LOTS_TABLE") ?? "tblC6w7KmJT2lA6MV";
  const leadsTable = readEnv("AIRTABLE_LEADS_TABLE") ?? "Leads";

  if (!token || !baseId) {
    throw new Error(
      "Missing AIRTABLE_API_TOKEN or AIRTABLE_BASE_ID (server-side only).",
    );
  }

  return { token, baseId, lotsTable, leadsTable };
}

function firstString(
  fields: LotFields,
  keys: string[],
): string | undefined {
  for (const key of keys) {
    const value = fields[key];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return undefined;
}

function firstNumber(
  fields: LotFields,
  keys: string[],
): number | undefined {
  for (const key of keys) {
    const value = fields[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === "string" && value.trim() && !Number.isNaN(Number(value))) {
      return Number(value);
    }
  }
  return undefined;
}

function normalizeLotType(value: string): LotType | null {
  const normalized = value.trim().toUpperCase();
  if (normalized === "T2" || normalized === "T3" || normalized === "T4") {
    return normalized;
  }
  return null;
}

function normalizeLotStatus(value: string): LotStatus | null {
  const normalized = value
    .trim()
    .toLowerCase()
    .normalize("NFC");

  if (normalized === "disponible") return "disponible";
  if (normalized === "optionné" || normalized === "optionne") return "optionné";
  if (normalized === "vendu") return "vendu";
  return null;
}

async function readAirtableError(response: Response): Promise<string> {
  try {
    const payload = (await response.json()) as {
      error?: { type?: string; message?: string } | string;
    };
    if (typeof payload.error === "string") {
      return payload.error;
    }
    if (payload.error?.message) {
      return `${payload.error.type ?? "ERROR"}: ${payload.error.message}`;
    }
  } catch {
    // ignore JSON parse errors
  }
  return `HTTP ${response.status}`;
}

function mapLot(record: AirtableRecord<LotFields>): Lot | null {
  const reference = firstString(record.fields, [
    "Reference",
    "Référence",
    "Name",
    "Lot",
    "Numero",
    "Numéro",
  ]);
  const rawType = firstString(record.fields, ["Type", "Typologie"]);
  const surface = firstNumber(record.fields, [
    "Surface_m2",
    "Surface",
    "Surface m2",
    "Surface (m²)",
  ]);
  const prix = firstNumber(record.fields, ["Prix", "Prix_TTC", "Price"]);
  const rawStatus = firstString(record.fields, ["Statut", "Status"]);

  if (!reference || !rawType || surface === undefined || prix === undefined || !rawStatus) {
    return null;
  }

  const type = normalizeLotType(rawType);
  const statut = normalizeLotStatus(rawStatus);
  if (!type || !statut) {
    return null;
  }

  return {
    id: record.id,
    reference,
    type,
    surface,
    prix,
    statut,
  };
}

/** Liste tous les lots (pas de cache : stock évolutif). */
export async function fetchLotsFromAirtable(): Promise<Lot[]> {
  const { token, baseId, lotsTable } = getConfig();
  const lots: Lot[] = [];
  let offset: string | undefined;

  do {
    const url = new URL(
      `${AIRTABLE_API}/${baseId}/${encodeURIComponent(lotsTable)}`,
    );
    if (offset) {
      url.searchParams.set("offset", offset);
    }

    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!response.ok) {
      const detail = await readAirtableError(response);
      throw new Error(
        `Airtable Lots error: ${detail} (base=${baseId}, table=${lotsTable})`,
      );
    }

    const data = (await response.json()) as AirtableListResponse<LotFields>;

    for (const record of data.records) {
      const lot = mapLot(record);
      if (lot) {
        lots.push(lot);
      }
    }

    offset = data.offset;
  } while (offset);

  return lots;
}

/** Crée une demande dans Leads avec statut "À contacter". */
export async function createInquiryInAirtable(
  inquiry: InquiryInput,
): Promise<{ id: string }> {
  const { token, baseId, leadsTable } = getConfig();

  const fields: Record<string, string | string[]> = {
    Nom_Complet: inquiry.nomComplet,
    Email: inquiry.email,
    Telephone: inquiry.telephone,
    Statut_Traitement: "À contacter",
  };

  if (inquiry.message) {
    fields.Message = inquiry.message;
  }

  if (inquiry.lotId) {
    // Champ lien Airtable vers Lots (ajuste le nom si différent en base).
    fields.Lot = [inquiry.lotId];
  }

  const response = await fetch(
    `${AIRTABLE_API}/${baseId}/${encodeURIComponent(leadsTable)}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ fields }),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const detail = await readAirtableError(response);
    throw new Error(`Airtable Leads error: ${detail}`);
  }

  const created = (await response.json()) as { id: string };
  return { id: created.id };
}
