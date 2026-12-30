import { z } from "zod";

export const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export const signUpSchema = z.object({
  name: z.string().trim().min(1, "Enter your full name."),
  phone: z.string().trim().min(1, "Enter your phone number."),
  email: z.string().trim().email("Enter a valid email address."),
  organisation: z.string().trim().optional().default(""),
  type: z.enum(["agent", "public"]),
  terms: z.literal(true, { error: "Accept the terms to continue." }),
});

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
