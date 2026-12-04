/** Statuts possibles d'un lot (Airtable `status`). */
export type LotStatus = "disponible" | "optionné" | "vendu";

/** Typologies filtrables (Airtable `type`). */
export type LotType = "T2" | "T3" | "T4";

/** Lot normalisé pour l'UI. */
export type Lot = {
  id: string;
  reference: string;
  type: LotType;
  surface: number;
  floor?: number;
  prix: number;
  statut: LotStatus;
};

/** Payload validé avant écriture dans la table Leads. */
export type InquiryInput = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message?: string;
  /** Record id Airtable du lot sélectionné → `interested_lot`. */
  lotId?: string;
  consent: true;
};
