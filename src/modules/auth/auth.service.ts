import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { pool } from "../../config/db.js";
import config from "../../config/env.js";
import AppError from "../../utils/AppError.js";
import type { LoginPayload, SignupPayload } from "./auth.validation.js";

const SALT_ROUNDS = 10;

const signup = async (payload: SignupPayload) => {
  const { name, email, password, role } = payload;

  const existing = await pool.query(`SELECT id FROM users WHERE email = $1`, [email]);
  if (existing.rowCount) {
    throw new AppError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role ?? "attendee"],
  );

  return result.rows[0];
};

const login = async (payload: LoginPayload) => {
  const { email, password } = payload;

  const result = await pool.query(
    `SELECT id, name, email, password, role FROM users WHERE email = $1`,
    [email],
  );
  const user = result.rows[0];

  const isPasswordValid = user ? await bcrypt.compare(password, user.password) : false;
  if (!user || !isPasswordValid) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign({ id: user.id, role: user.role }, config.jwt_secret, {
    expiresIn: config.jwt_expires_in as NonNullable<SignOptions["expiresIn"]>,
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signup,
  login,
};
