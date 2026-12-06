import type { InquiryInput, Lot, LotStatus, LotType } from "@/types/real-estate";

const API_URL = "https://api.airtable.com/v0";

function config() {
  const token = process.env.AIRTABLE_API_TOKEN;
  const baseId = process.env.AIRTABLE_BASE_ID;
  if (!token || !baseId) {
    throw new Error("Configuration Airtable manquante");
  }
  return {
    baseId,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    lotsTable: process.env.AIRTABLE_LOTS_TABLE ?? "Lots",
    demandesTable: process.env.AIRTABLE_DEMANDES_TABLE ?? "Leads",
  };
}

interface AirtableRecord {
  id: string;
  fields: Record<string, unknown>;
}

interface AirtableListResponse {
  records: AirtableRecord[];
  offset?: string;
}

function toLot(record: AirtableRecord): Lot {
  const f = record.fields;
  return {
    id: record.id,
    reference: String(f.reference ?? ""),
    type: f.type as LotType,
    area: Number(f.area ?? 0),
    floor: Number(f.floor ?? 0),
    price: Number(f.price ?? 0),
    status: f.status as LotStatus,
  };
}

export async function fetchLotsFromAirtable(): Promise<Lot[]> {
  const { baseId, headers, lotsTable } = config();
  const records: AirtableRecord[] = [];
  let offset: string | undefined;

  do {
    const url = new URL(`${API_URL}/${baseId}/${encodeURIComponent(lotsTable)}`);
    if (offset) url.searchParams.set("offset", offset);

    const res = await fetch(url, { headers, cache: "no-store" });
    if (!res.ok) throw new Error(`Airtable Lots: ${res.status}`);

    const data: AirtableListResponse = await res.json();
    records.push(...data.records);
    offset = data.offset;
  } while (offset);

  return records.map(toLot);
}

export async function countInquiriesInAirtable(): Promise<number> {
  const { baseId, headers, demandesTable } = config();
  let total = 0;
  let offset: string | undefined;

  do {
    const url = new URL(`${API_URL}/${baseId}/${encodeURIComponent(demandesTable)}`);
    url.searchParams.append("fields[]", "consent");
    if (offset) url.searchParams.set("offset", offset);

    const res = await fetch(url, { headers, cache: "no-store" });
    if (!res.ok) throw new Error(`Airtable Leads: ${res.status}`);

    const data: AirtableListResponse = await res.json();
    total += data.records.length;
    offset = data.offset;
  } while (offset);

  return total;
}

export async function createInquiryInAirtable(input: InquiryInput): Promise<void> {
  const { baseId, headers, demandesTable } = config();

  const res = await fetch(
    `${API_URL}/${baseId}/${encodeURIComponent(demandesTable)}`,
    {
      method: "POST",
      headers,
      cache: "no-store",
      body: JSON.stringify({
        fields: {
          last_name: input.lastName,
          first_name: input.firstName,
          email: input.email,
          phone: input.phone,
          message: input.message,
          consent: input.rgpdConsent,
          lead_status: "nouveau",
          source: input.source ?? "site web",
          interested_lot: input.lotId ? [input.lotId] : [],
        },
      }),
    },
  );

  if (!res.ok) throw new Error(`Airtable Demandes: ${res.status}`);
}
