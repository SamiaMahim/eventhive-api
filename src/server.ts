import express, { type NextFunction, type Request, type Response } from "express";
import app from "./app.js";
import { initDB, pool } from "./config/db.js";
import config from "./config/env.js";

// Run table creation once per process (or once per serverless cold start).
let dbReady: Promise<void> | null = null;
const ensureDB = () => {
  if (!dbReady) {
    dbReady = initDB().catch((error) => {
      dbReady = null; // allow a retry on the next request
      throw error;
    });
  }
  return dbReady;
};

// Serverless entry (Vercel): make sure the DB is initialised, then hand off to the app.
const handler = express();
handler.use(async (_req: Request, res: Response, next: NextFunction) => {
  try {
    await ensureDB();
    next();
  } catch (error) {
    console.error("Database initialisation failed:", error);
    res.status(500).json({ success: false, message: "Database connection failed" });
  }
});
handler.use(app);

// Local / long-running server. Vercel sets VERCEL=1, so this is skipped there.
if (!process.env.VERCEL) {
  const main = async () => {
    try {
      await ensureDB();
      console.log("Database connected");

      const server = app.listen(config.port, () => {
        console.log(`EventHive API is running on port ${config.port}`);
      });

      const shutdown = () => {
        server.close(() => {
          pool.end().finally(() => process.exit(0));
        });
      };

      process.on("SIGTERM", shutdown);
      process.on("SIGINT", shutdown);
    } catch (error) {
      console.error("Failed to start server:", error);
      process.exit(1);
    }
  };

  main();
}

export default handler;
