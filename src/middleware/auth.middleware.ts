import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config/env.js";
import AppError from "../utils/AppError.js";
import { USER_ROLE, type Role } from "../types/index.js";

const extractToken = (header: string | undefined): string | null => {
  if (!header) {
    return null;
  }
  const parts = header.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0] || null;
  }
  if (parts.length === 2 && parts[0]?.toLowerCase() === "bearer") {
    return parts[1] || null;
  }
  return null;
};

const isRole = (value: unknown): value is Role =>
  value === USER_ROLE.attendee || value === USER_ROLE.organizer;

const auth = (...roles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const token = extractToken(req.headers.authorization);
    if (!token) {
      throw new AppError(401, "Unauthorized access");
    }

    let decoded: string | jwt.JwtPayload;
    try {
      decoded = jwt.verify(token, config.jwt_secret);
    } catch {
      throw new AppError(401, "Invalid or expired token");
    }

    if (typeof decoded === "string" || typeof decoded.id !== "number" || !isRole(decoded.role)) {
      throw new AppError(401, "Invalid or expired token");
    }

    if (roles.length && !roles.includes(decoded.role)) {
      throw new AppError(403, "Forbidden: you do not have permission to perform this action");
    }

    req.user = { id: decoded.id, role: decoded.role };
    next();
  };
};

export default auth;
