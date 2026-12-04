/** Statuts possibles d'un lot dans Airtable. */
export type LotStatus = "disponible" | "optionné" | "vendu";

/** Typologies filtrables côté catalogue. */
export type LotType = "T2" | "T3" | "T4";

/** Lot normalisé pour l'UI (champs Airtable → camelCase). */
export type Lot = {
  id: string;
  reference: string;
  type: LotType;
  surface: number;
  prix: number;
  statut: LotStatus;
};

/** Payload validé avant écriture dans la table Leads. */
export type InquiryInput = {
  nomComplet: string;
  email: string;
  telephone: string;
  message?: string;
  /** Record id Airtable du lot sélectionné (lien optionnel). */
  lotId?: string;
};
