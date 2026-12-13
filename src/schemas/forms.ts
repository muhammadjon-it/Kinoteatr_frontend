import { z } from "zod";

// Формаҳо пеш аз ирсол майдонҳои ҳатмиро месанҷанд.
export const customerSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Enter at least two characters")
    .max(100),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9]{9,15}$/, "Enter 9–15 digits, with an optional +"),
});
export const loginSchema = z.object({
  email: z.email("Enter a valid email").max(160),
  password: z.string().min(1, "Enter your password").max(512),
});
