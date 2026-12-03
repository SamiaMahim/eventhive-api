import { z } from "zod";

export const idParamSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/, "Id must be a positive integer")
    .transform(Number)
    .refine((value) => Number.isSafeInteger(value) && value <= 2147483647, "Id is out of range"),
});

export const parseId = (value: unknown): number => idParamSchema.parse({ id: value }).id;
