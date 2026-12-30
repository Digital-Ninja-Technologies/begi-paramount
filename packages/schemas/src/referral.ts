import { z } from "zod";

export const companyIdSchema = z.enum([
  "paramount",
  "bfm",
  "clean",
  "gavikina",
]);

export const referralStatusSchema = z.enum([
  "submitted",
  "contacted",
  "inspection",
  "quoted",
  "won",
  "part_paid",
  "paid",
  "lost",
  "not_eligible",
]);

export const newReferralSchema = z.object({
  companyId: companyIdSchema,
  clientName: z.string().trim().min(1, "Enter the client's name."),
  organisation: z.string().trim().optional().default(""),
  phone: z.string().trim().min(1, "Enter the client's phone number."),
  email: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || z.email().safeParse(value).success,
      "Enter a valid email address for the client.",
    )
    .default(""),
  service: z.string().trim().min(1, "Choose a service."),
  estimatedValue: z.number().int().positive().safe().optional(),
  notes: z.string().trim().default(""),
  documents: z.array(z.string()).default([]),
  consent: z.literal(true, {
    error: "Confirm that the client agreed to be contacted.",
  }),
});

export const referralStatusUpdateSchema = z
  .object({
    status: referralStatusSchema,
    note: z.string().trim().default(""),
  })
  .superRefine((data, ctx) => {
    if (
      (data.status === "lost" || data.status === "not_eligible") &&
      !data.note
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["note"],
        message: "Enter a reason. The agent will see it.",
      });
    }
  });

export const resolveFlagSchema = z
  .object({
    keep: z.boolean(),
    reason: z.string().trim().default(""),
  })
  .superRefine((data, ctx) => {
    if (!data.keep && !data.reason) {
      ctx.addIssue({
        code: "custom",
        path: ["reason"],
        message: "Enter a reason. The agent will see it.",
      });
    }
  });

export const reassignReferralSchema = z.object({
  companyId: companyIdSchema,
  service: z.string().trim().min(1, "Choose a service."),
});

export type CompanyIdInput = z.infer<typeof companyIdSchema>;
export type ReferralStatusInput = z.infer<typeof referralStatusSchema>;
export type NewReferralInput = z.infer<typeof newReferralSchema>;
export type ReferralStatusUpdateInput = z.infer<
  typeof referralStatusUpdateSchema
>;
export type ResolveFlagInput = z.infer<typeof resolveFlagSchema>;
export type ReassignReferralInput = z.infer<typeof reassignReferralSchema>;
