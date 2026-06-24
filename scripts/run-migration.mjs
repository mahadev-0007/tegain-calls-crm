import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import postgres from "postgres";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRef = "indzklwtmhppfhmrkqzv";
const password = process.env.SUPABASE_DB_PASSWORD;

if (!password) {
  console.error("Missing SUPABASE_DB_PASSWORD environment variable");
  process.exit(1);
}

const sql = readFileSync(
  join(__dirname, "../supabase/migrations/001_initial_schema.sql"),
  "utf8"
);

async function main() {
  const poolerHosts = [
    `aws-1-ap-south-1.pooler.supabase.com:5432`,
    `aws-0-ap-south-1.pooler.supabase.com:5432`,
    `aws-1-ap-south-1.pooler.supabase.com:6543`,
  ];

  let db = null;
  let lastError = null;

  for (const host of poolerHosts) {
    const url = `postgresql://postgres.${projectRef}:${encodeURIComponent(password)}@${host}/postgres`;
    try {
      const client = postgres(url, {
        ssl: "require",
        max: 1,
        connect_timeout: 15,
        prepare: false,
      });
      await client`SELECT 1`;
      db = client;
      console.log(`Connected via ${host}`);
      break;
    } catch (err) {
      lastError = err;
    }
  }

  if (!db) {
    console.error("Failed to connect:", lastError?.message || "unknown error");
    process.exit(1);
  }

  try {
    await db.unsafe(sql);
    console.log("Migration completed successfully!");

    const packages = await db`SELECT name, price FROM packages ORDER BY sort_order`;
    console.log("Packages seeded:", packages);
  } catch (err) {
    if (err.message?.includes("already exists")) {
      console.log("Some objects already exist — checking tables...");
      const packages = await db`SELECT name, price FROM packages ORDER BY sort_order`.catch(() => null);
      if (packages?.length) {
        console.log("Migration already applied. Packages:", packages);
      } else {
        console.error("Migration error:", err.message);
        process.exit(1);
      }
    } else {
      console.error("Migration error:", err.message);
      process.exit(1);
    }
  } finally {
    await db.end();
  }
}

main();