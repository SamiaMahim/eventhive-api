import app from "./app";
import { initDB, pool } from "./config/db";
import config from "./config/env";

const main = async () => {
  try {
    await initDB();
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
