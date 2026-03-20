import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import * as schema from "./schema";

const dbPath =
  process.env.DATABASE_URL?.startsWith("./") || !process.env.DATABASE_URL
    ? (process.env.DATABASE_URL ?? "codesentinel.db")
    : process.env.DATABASE_URL;

const sqlite = new Database(dbPath);

// Enable WAL mode for better concurrent performance
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

export const db = drizzle(sqlite, { schema });
export default db;
