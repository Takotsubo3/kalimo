export type LotType = "T2" | "T3" | "T4";

export type LotStatus = "disponible" | "optionné" | "vendu";

export interface Lot {
  id: string;
  reference: string;
  type: LotType;
  area: number;
  floor: number;
  price: number;
  status: LotStatus;
}

export interface InquiryInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
  lotId?: string;
  rgpdConsent: boolean;
  source?: string;
}
