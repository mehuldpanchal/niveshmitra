import { z } from "zod";

export const txnSchema = z.object({
  clientId: z.string().optional(),
  purchaseDate: z.string().min(1),
  redemptionDate: z.string().min(1),
  oldNav: z.number().nonnegative(),
  newNav: z.number().nonnegative(),
  units: z.number().positive(),
  investmentType: z.enum(["SIP", "Lumpsum"])
});

export type TxnFormData = z.infer<typeof txnSchema>;
