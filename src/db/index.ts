import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const isDevelopment = process.env.NODE_ENV === "development";

const pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  ssl: isDevelopment
    ? false
    : {
        rejectUnauthorized: false,
      },
});

export const db = drizzle(pool, { schema });
