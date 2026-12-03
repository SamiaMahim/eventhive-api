import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import AppError, { type FieldError } from "../utils/AppError.js";

interface PgError {
  code: string;
  constraint?: string;
}

const isPgError = (error: unknown): error is PgError =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  typeof (error as { code: unknown }).code === "string" &&
  /^[0-9A-Z]{5}$/.test((error as { code: string }).code);

const isJsonSyntaxError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  (error as { type?: unknown }).type === "entity.parse.failed";

export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

export const globalErrorHandler = (
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  let statusCode = 500;
  let message = "Internal Server Error";
  let errors: FieldError[] | undefined;

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    errors = error.errors;
  } else if (error instanceof ZodError) {
    statusCode = 400;
    message = "Validation Error";
    errors = error.issues.map((issue) => ({
      field: issue.path.map(String).join(".") || "body",
      message: issue.message,
    }));
  } else if (isJsonSyntaxError(error)) {
    statusCode = 400;
    message = "Malformed JSON in request body";
  } else if (isPgError(error)) {
    if (error.code === "23505") {
      statusCode = 409;
      message = error.constraint?.includes("email") ? "Email already registered" : "Duplicate value";
    } else if (error.code === "23514" || error.code === "22P02" || error.code === "22003" || error.code === "22007" || error.code === "22008") {
      statusCode = 400;
      message = "Invalid input";
    } else if (error.code === "23503") {
      statusCode = 404;
      message = "Related resource not found";
    }
  }

  if (statusCode === 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  });
};
