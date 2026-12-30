import { z } from "zod";

export const portalReferralsSearchSchema = z.object({
  stage: z
    .enum(["all", "submitted", "progress", "won", "paid", "closed"])
    .optional()
    .catch(undefined),
});

export const adminReferralsSearchSchema = z.object({
  view: z
    .enum(["all", "flagged", "open", "won", "paid", "closed"])
    .optional()
    .catch(undefined),
});

export const adminReferrersSearchSchema = z.object({
  status: z
    .enum(["all", "pending", "active", "suspended", "rejected"])
    .optional()
    .catch(undefined),
});

export const adminWithdrawalsSearchSchema = z.object({
  status: z
    .enum(["all", "requested", "approved", "rejected", "paid"])
    .optional()
    .catch(undefined),
});

export const loginSearchSchema = z.object({
  redirect: z.string().optional().catch(""),
});

export type PortalReferralsSearch = z.infer<typeof portalReferralsSearchSchema>;
export type AdminReferralsSearch = z.infer<typeof adminReferralsSearchSchema>;
export type AdminReferrersSearch = z.infer<typeof adminReferrersSearchSchema>;
export type AdminWithdrawalsSearch = z.infer<
  typeof adminWithdrawalsSearchSchema
>;
export type LoginSearch = z.infer<typeof loginSearchSchema>;
