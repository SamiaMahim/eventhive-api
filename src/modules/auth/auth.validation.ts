import { z } from "zod";

export const signupSchema = z.object({
  name: z.string({ error: "Name is required" }).trim().min(1, "Name is required").max(255),
  email: z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .pipe(z.email("Invalid email address").max(255)),
  password: z.string({ error: "Password is required" }).min(6, "Password must be at least 6 characters"),
  role: z.enum(["attendee", "organizer"], { error: "Role must be attendee or organizer" }).optional(),
});

export const loginSchema = z.object({
  email: z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .pipe(z.email("Invalid email address")),
  password: z.string({ error: "Password is required" }).min(1, "Password is required"),
});

export type SignupPayload = z.infer<typeof signupSchema>;
export type LoginPayload = z.infer<typeof loginSchema>;
