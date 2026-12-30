import { z } from "zod";
import { companyIdSchema } from "./referral";

export const commissionTypeSchema = z.enum(["percentage", "fixed"]);

export const referralCommissionSchema = z
  .object({
    type: commissionTypeSchema,
    value: z
      .number()
      .int()
      .positive("Enter how much the commission is.")
      .safe(),
    cap: z.number().int().positive().safe().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === "percentage" && data.value > 10000) {
      ctx.addIssue({
        code: "custom",
        path: ["value"],
        message: "A percentage cannot be more than 100%.",
      });
    }
  });

export const commissionRuleSchema = z
  .object({
    companyId: companyIdSchema,
    service: z.string().trim().min(1).optional(),
    type: commissionTypeSchema,
    value: z
      .number()
      .int()
      .positive("Enter how much the commission is.")
      .safe(),
    months: z
      .number()
      .int()
      .min(0)
      .max(120, "Enter a number of months between 0 and 120."),
    cap: z.number().int().positive().safe().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === "percentage" && data.value > 10000) {
      ctx.addIssue({
        code: "custom",
        path: ["value"],
        message: "A percentage cannot be more than 100%.",
      });
    }
  });

export const recordPaymentSchema = z.object({
  invoiceTotal: z.number().int().positive().safe().optional(),
  paid: z
    .number()
    .int()
    .min(1, "Enter a percentage between 0.01 and 100.")
    .max(10000, "Enter a percentage between 0.01 and 100."),
  paidOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter the date the client paid."),
});

export const reversePaymentSchema = z.object({
  reason: z.string().trim().min(1, "Enter a reason. The agent will see it."),
});

export type CommissionTypeInput = z.infer<typeof commissionTypeSchema>;
export type ReferralCommissionInput = z.infer<typeof referralCommissionSchema>;
export type CommissionRuleInput = z.infer<typeof commissionRuleSchema>;
export type RecordPaymentInput = z.infer<typeof recordPaymentSchema>;
export type ReversePaymentInput = z.infer<typeof reversePaymentSchema>;
