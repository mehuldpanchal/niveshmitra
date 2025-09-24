export type InvestmentType = "SIP" | "Lumpsum";

export interface Txn {
  clientId?: string;
  purchaseDate: string;
  redemptionDate: string;
  oldNav: number;
  newNav: number;
  units: number;
  investmentType: InvestmentType;
}

export interface ComputedTxn extends Txn {
  holdingDays: number;
  holdingMonths: number;
  invested: number;
  redeemed: number;
  profit: number;
  gainType: "LTCG" | "STCG" | "No Gain";
  taxableLTCG: number;
  ltcgTax: number;
  stcgTax: number;
  totalTax: number;
}


