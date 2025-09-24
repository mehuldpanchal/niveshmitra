import { differenceInCalendarDays, differenceInMonths, parseISO } from "date-fns";
import type { Txn, ComputedTxn } from "./types";

// Budget 2024 constants
const LTCG_EXEMPTION = 125000; // ₹1.25L annual exemption for LTCG

// Tax rates (post 23 Jul 2024)
function ratesFor(_date: Date) {
  return {
    ltcg: 0.125, // 12.5%
    stcg: 0.20   // 20%
  };
}

export function classify(purchase: Date, redemption: Date, profit: number) {
  const months = differenceInMonths(redemption, purchase);
  
  if (profit <= 0) {
    return { gainType: "No Gain" as const, months };
  }
  
  return {
    gainType: months > 12 ? "LTCG" as const : "STCG" as const,
    months
  };
}

export function computeBatch(txns: Txn[]): ComputedTxn[] {
  // Sort transactions by redemption date ascending
  const sortedTxns = [...txns].sort((a, b) => 
    parseISO(a.redemptionDate).getTime() - parseISO(b.redemptionDate).getTime()
  );

  const results: ComputedTxn[] = [];
  let runningLTCG = 0;

  for (const txn of sortedTxns) {
    const purchaseDate = parseISO(txn.purchaseDate);
    const redemptionDate = parseISO(txn.redemptionDate);
    
    // Calculate basic values
    const invested = txn.oldNav * txn.units;
    const redeemed = txn.newNav * txn.units;
    const profit = redeemed - invested;
    const holdingDays = differenceInCalendarDays(redemptionDate, purchaseDate);
    const holdingMonths = differenceInMonths(redemptionDate, purchaseDate);
    
    // Classify gain type
    const { gainType } = classify(purchaseDate, redemptionDate, profit);
    
    let taxableLTCG = 0;
    let ltcgTax = 0;
    let stcgTax = 0;
    
    if (gainType === "LTCG" && profit > 0) {
      // LTCG Tax Calculation: Apply ₹1.25L exemption to all LTCG transactions
      // Calculate exemption remaining (tracked across all transactions)
      const exemptionRemaining = Math.max(0, LTCG_EXEMPTION - runningLTCG);
      taxableLTCG = Math.max(0, profit - exemptionRemaining);
      ltcgTax = taxableLTCG * ratesFor(redemptionDate).ltcg;
      
      // Update running LTCG (for exemption tracking)
      runningLTCG += Math.max(0, profit);
    } else if (gainType === "STCG" && profit > 0) {
      // STCG: No exemption, full profit is taxable at 20%
      stcgTax = profit * ratesFor(redemptionDate).stcg;
    }
    
    const totalTax = ltcgTax + stcgTax;
    
    results.push({
      ...txn,
      holdingDays,
      holdingMonths,
      invested,
      redeemed,
      profit,
      gainType,
      taxableLTCG,
      ltcgTax,
      stcgTax,
      totalTax
    });
  }
  
  return results;
}
