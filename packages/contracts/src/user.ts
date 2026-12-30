import { ALL_PERMISSIONS } from "@begi-paramount/domain";
import { z } from "zod";
import { companyIdSchema } from "./referral";

export const roleIdSchema = z.enum([
  "super_admin",
  "referral_manager",
  "finance",
  "company_viewer",
]);

export const userStatusSchema = z.enum(["invited", "active", "suspended"]);

const permissionSet = new Set(ALL_PERMISSIONS);

export const userInputSchema = z
  .object({
    id: z.string().optional(),
    name: z.string().trim().min(1, "Enter their full name."),
    phone: z.string().trim().min(1, "Enter their phone number."),
    email: z.string().trim().email("Enter a valid email address."),
    role: roleIdSchema,
    permissions: z
      .array(z.string())
      .refine(
        (list) => list.every((item) => permissionSet.has(item)),
        "That includes a permission this portal does not have.",
      ),
    allCompanies: z.boolean(),
    companyIds: z.array(companyIdSchema),
  })
  .superRefine((data, ctx) => {
    if (
      data.role !== "super_admin" &&
      !data.allCompanies &&
      data.companyIds.length === 0
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["companyIds"],
        message: "Choose at least one company.",
      });
    }
  });

export type RoleIdInput = z.infer<typeof roleIdSchema>;
export type UserStatusInput = z.infer<typeof userStatusSchema>;
export type UserSchemaInput = z.infer<typeof userInputSchema>;
