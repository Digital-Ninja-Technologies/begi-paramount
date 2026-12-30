import { z } from "zod";
import { companyIdSchema } from "./referral";

export const settingsSchema = z.object({
  minWithdrawal: z
    .number()
    .int()
    .positive("Enter the smallest withdrawal.")
    .safe(),
  holdingDays: z
    .number()
    .int()
    .min(0, "Enter days between 0 and 365.")
    .max(365, "Enter days between 0 and 365."),
  attributionDays: z
    .number()
    .int()
    .min(0, "Enter days between 0 and 365.")
    .max(365, "Enter days between 0 and 365."),
  activeCompanies: z
    .array(companyIdSchema)
    .min(1, "Keep at least one company switched on."),
});

export const faqItemSchema = z.object({
  q: z.string().trim(),
  a: z.string().trim(),
});

export const contentSchema = z.object({
  terms: z.string().trim().min(1, "Enter the terms."),
  faqs: z
    .array(faqItemSchema)
    .refine(
      (items) =>
        items
          .filter((item) => item.q.length > 0 || item.a.length > 0)
          .every((item) => item.q.length > 0 && item.a.length > 0),
      "Give every question an answer.",
    ),
});

export type SettingsInput = z.infer<typeof settingsSchema>;
export type FaqItemInput = z.infer<typeof faqItemSchema>;
export type ContentInput = z.infer<typeof contentSchema>;
