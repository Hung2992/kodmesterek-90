
import { z } from "zod";
import { TransactionType, TransactionMethod, TransactionStatus, TransactionCurrency } from "@/types/transaction";

export const transactionSchema = z.object({
  type: z.enum(['income', 'expense', 'withdrawal', 'deposit', 'pending'], {
    required_error: "Típus megadása kötelező"
  }),
  amount: z.number({
    required_error: "Összeg megadása kötelező",
    invalid_type_error: "Az összegnek számnak kell lennie"
  }).positive({
    message: "Az összegnek pozitív számnak kell lennie"
  }),
  currency: z.enum(['HUF', 'EUR', 'USD'], {
    required_error: "Pénznem megadása kötelező"
  }),
  method: z.enum(['bank_transfer', 'stripe', 'paypal', 'cash', 'other'], {
    required_error: "Fizetési mód megadása kötelező"
  }),
  description: z.string({
    required_error: "Leírás megadása kötelező"
  }).min(3, {
    message: "A leírásnak legalább 3 karakter hosszúnak kell lennie"
  }).max(100, {
    message: "A leírás nem lehet 100 karakternél hosszabb"
  }),
  status: z.enum(['pending', 'completed', 'failed'], {
    required_error: "Státusz megadása kötelező"
  }),
  timestamp: z.string({
    required_error: "Dátum megadása kötelező"
  }).refine((date) => !isNaN(Date.parse(date)), {
    message: "Érvénytelen dátum formátum"
  })
});

export type TransactionFormValues = z.infer<typeof transactionSchema>;

