import { z } from "zod";

export const bankSchema = z.object({
  bankName: z.string().trim().min(1, "Enter your bank."),
  accountNumber: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Enter the 10-digit account number."),
  accountName: z.string().trim().min(1, "Enter the account name."),
});

export const withdrawalRequestSchema = z.object({
  amount: z.number().int().positive("Enter a withdrawal amount.").safe(),
});

export const reviewWithdrawalSchema = z
  .object({
    approve: z.boolean(),
    reason: z.string().trim().default(""),
  })
  .superRefine((data, ctx) => {
    if (!data.approve && !data.reason) {
      ctx.addIssue({
        code: "custom",
        path: ["reason"],
        message: "Enter a reason. The agent will see it.",
      });
    }
  });

export const markPaidSchema = z.object({
  reference: z.string().trim().min(1, "Enter the transfer reference."),
});

export type BankInput = z.infer<typeof bankSchema>;
export type WithdrawalRequestInput = z.infer<typeof withdrawalRequestSchema>;
export type ReviewWithdrawalInput = z.infer<typeof reviewWithdrawalSchema>;
export type MarkPaidInput = z.infer<typeof markPaidSchema>;
