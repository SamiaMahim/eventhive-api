import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env"), quiet: true });

const required = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

const config = {
  port: Number(process.env.PORT) || 5000,
  database_url: required("DATABASE_URL"),
  jwt_secret: required("JWT_SECRET"),
  jwt_expires_in: process.env.JWT_EXPIRES_IN || "7d",
};

export default config;
