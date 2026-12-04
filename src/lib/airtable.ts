import type { InquiryInput, Lot, LotStatus, LotType } from "@/types/real-estate";

const AIRTABLE_API = "https://api.airtable.com/v0";

/** Defaults from the KALIMO Airtable base (stable table ids). */
const DEFAULT_BASE_ID = "appAZ5FvZHIe9cvJd";
const DEFAULT_LOTS_TABLE = "tblC6w7KmJT2lA6MV";
const DEFAULT_LEADS_TABLE = "tblky8Rluvcp7mhQ1";

type AirtableRecord<TFields> = {
  id: string;
  fields: TFields;
};

type AirtableListResponse<TFields> = {
  records: AirtableRecord<TFields>[];
  offset?: string;
};

/** Champs bruts de la table Lots. */
type LotFields = {
  reference?: string;
  type?: string;
  area?: number;
  floor?: number;
  price?: number;
  status?: string;
};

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
  const baseId = readEnv("AIRTABLE_BASE_ID") ?? DEFAULT_BASE_ID;
  const lotsTable = readEnv("AIRTABLE_LOTS_TABLE") ?? DEFAULT_LOTS_TABLE;
  const leadsTable = readEnv("AIRTABLE_LEADS_TABLE") ?? DEFAULT_LEADS_TABLE;

  if (!token) {
    throw new Error("Missing AIRTABLE_API_TOKEN (server-side only).");
  }

  // Catch swapped .env values early (token in BASE_ID → Airtable NOT_FOUND).
  if (!token.startsWith("pat") && !token.startsWith("key")) {
    throw new Error(
      "AIRTABLE_API_TOKEN looks invalid (expected a value starting with pat…).",
    );
  }
  if (!baseId.startsWith("app")) {
    throw new Error(
      "AIRTABLE_BASE_ID looks invalid (expected app…, not a pat… token or table name).",
    );
  }

  return { token, baseId, lotsTable, leadsTable };
}

function normalizeLotType(value: string): LotType | null {
  const normalized = value.trim().toUpperCase();
  if (normalized === "T2" || normalized === "T3" || normalized === "T4") {
    return normalized;
  }
  return null;
}

function normalizeLotStatus(value: string): LotStatus | null {
  const normalized = value.trim().toLowerCase().normalize("NFC");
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
    if (payload.error?.type || payload.error?.message) {
      return [payload.error.type, payload.error.message]
        .filter(Boolean)
        .join(": ");
    }
  } catch {
    // ignore JSON parse errors
  }
  return `HTTP ${response.status}`;
}

function mapLot(record: AirtableRecord<LotFields>): Lot | null {
  const { reference, type, area, floor, price, status } = record.fields;

  if (
    !reference ||
    !type ||
    typeof area !== "number" ||
    typeof price !== "number" ||
    !status
  ) {
    return null;
  }

  const lotType = normalizeLotType(type);
  const statut = normalizeLotStatus(status);
  if (!lotType || !statut) {
    return null;
  }

  const lot: Lot = {
    id: record.id,
    reference,
    type: lotType,
    surface: area,
    prix: price,
    statut,
  };

  if (typeof floor === "number") {
    lot.floor = floor;
  }

  return lot;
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

/** Crée une demande dans Leads avec `lead_status: nouveau`. */
export async function createInquiryInAirtable(
  inquiry: InquiryInput,
): Promise<{ id: string }> {
  const { token, baseId, leadsTable } = getConfig();

  const fields: Record<string, string | boolean | string[]> = {
    first_name: inquiry.firstName,
    last_name: inquiry.lastName,
    email: inquiry.email,
    phone: inquiry.phone,
    consent: inquiry.consent,
    lead_status: "nouveau",
    source: "site-web",
  };

  if (inquiry.message) {
    fields.message = inquiry.message;
  }

  if (inquiry.lotId) {
    fields.interested_lot = [inquiry.lotId];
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
    throw new Error(
      `Airtable Leads error: ${detail} (base=${baseId}, table=${leadsTable})`,
    );
  }

  const created = (await response.json()) as { id: string };
  return { id: created.id };
}
