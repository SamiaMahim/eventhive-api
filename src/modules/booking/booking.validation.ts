import { z } from "zod";

const positiveInt = (field: string) =>
  z
    .number({ error: `${field} must be a number` })
    .int(`${field} must be an integer`)
    .min(1, "Must be at least 1")
    .max(2147483647, `${field} is too large`);

export const createBookingSchema = z.object({
  event_id: positiveInt("Event id"),
  tickets_booked: positiveInt("Tickets booked"),
});

export type CreateBookingPayload = z.infer<typeof createBookingSchema>;
