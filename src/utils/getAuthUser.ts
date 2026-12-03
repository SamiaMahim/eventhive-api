import type { Request } from "express";
import type { AuthUser } from "../types";
import AppError from "./AppError";

const getAuthUser = (req: Request): AuthUser => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized access");
  }
  return req.user;
};

export default getAuthUser;
