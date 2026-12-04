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

/** Champs bruts de la table Lots (noms Airtable). */
type LotFields = {
  Reference?: string;
  Type?: string;
  Surface_m2?: number;
  Prix?: number;
  Statut?: string;
};

function getConfig() {
  const token = process.env.AIRTABLE_API_TOKEN;
  const baseId = process.env.AIRTABLE_BASE_ID;
  const lotsTable = process.env.AIRTABLE_LOTS_TABLE ?? "Lots";
  const leadsTable = process.env.AIRTABLE_LEADS_TABLE ?? "Leads";

  if (!token || !baseId) {
    throw new Error(
      "Missing AIRTABLE_API_TOKEN or AIRTABLE_BASE_ID (server-side only).",
    );
  }

  return { token, baseId, lotsTable, leadsTable };
}

function isLotType(value: string): value is LotType {
  return value === "T2" || value === "T3" || value === "T4";
}

function isLotStatus(value: string): value is LotStatus {
  return (
    value === "disponible" || value === "optionné" || value === "vendu"
  );
}

function mapLot(record: AirtableRecord<LotFields>): Lot | null {
  const { Reference, Type, Surface_m2, Prix, Statut } = record.fields;

  if (
    !Reference ||
    !Type ||
    !isLotType(Type) ||
    typeof Surface_m2 !== "number" ||
    typeof Prix !== "number" ||
    !Statut ||
    !isLotStatus(Statut)
  ) {
    return null;
  }

  return {
    id: record.id,
    reference: Reference,
    type: Type,
    surface: Surface_m2,
    prix: Prix,
    statut: Statut,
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
      throw new Error(`Airtable Lots error: ${response.status}`);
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
    throw new Error(`Airtable Leads error: ${response.status}`);
  }

  const created = (await response.json()) as { id: string };
  return { id: created.id };
}
