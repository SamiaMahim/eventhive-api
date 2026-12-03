import { z } from "zod";

const requiredText = (field: string, max = 255) =>
  z.string({ error: `${field} is required` }).trim().min(1, `${field} is required`).max(max);

const dateField = z
  .string({ error: "Date is required" })
  .refine((value) => !Number.isNaN(Date.parse(value)), "Date must be a valid date-time")
  .transform((value) => new Date(value).toISOString());

const totalSeatsField = z
  .number({ error: "Total seats must be a number" })
  .int("Total seats must be an integer")
  .positive("Total seats must be greater than 0")
  .max(2147483647, "Total seats is too large");

const priceField = z
  .number({ error: "Price must be a number" })
  .nonnegative("Price must be 0 or greater")
  .max(99999999.99, "Price is too large")
  .refine((value) => Math.abs(Math.round(value * 100) - value * 100) < 1e-6, "Price can have at most 2 decimal places");

export const createEventSchema = z.object({
  title: requiredText("Title"),
  description: requiredText("Description", 10000),
  category: requiredText("Category", 100),
  date: dateField,
  location: requiredText("Location"),
  total_seats: totalSeatsField,
  price: priceField,
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one field must be provided for update",
    path: ["body"],
  });

export const eventQuerySchema = z.object({
  search: z.string().optional(),
});

export type CreateEventPayload = z.infer<typeof createEventSchema>;
export type UpdateEventPayload = z.infer<typeof updateEventSchema>;
