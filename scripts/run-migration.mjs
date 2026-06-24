import { readFileSync, readdirSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import postgres from "postgres";

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRef = "indzklwtmhppfhmrkqzv";

function loadEnvFile() {
  try {
    const envPath = join(__dirname, "../.env.local");
    const content = readFileSync(envPath, "utf8");
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = value;
    }
  } catch {
    // .env.local optional if vars are already exported
  }
}

loadEnvFile();

const password = process.env.SUPABASE_DB_PASSWORD;

if (!password) {
  console.error("Missing SUPABASE_DB_PASSWORD environment variable");
  console.error("Add it to .env.local or export it before running db:migrate");
  process.exit(1);
}

const migrationsDir = join(__dirname, "../supabase/migrations");

async function connect() {
  const poolerHosts = [
    `aws-1-ap-south-1.pooler.supabase.com:5432`,
    `aws-0-ap-south-1.pooler.supabase.com:5432`,
    `aws-1-ap-south-1.pooler.supabase.com:6543`,
  ];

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
      console.log(`Connected via ${host}`);
      return client;
    } catch (err) {
      lastError = err;
    }
  }

  throw new Error(lastError?.message || "Failed to connect to database");
}

async function ensureMigrationsTable(db) {
  await db`
    CREATE TABLE IF NOT EXISTS _schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
}

async function main() {
  const db = await connect();

  try {
    await ensureMigrationsTable(db);

    const files = readdirSync(migrationsDir)
      .filter((f) => f.endsWith(".sql"))
      .sort();

    const applied = await db`SELECT name FROM _schema_migrations`;
    const appliedSet = new Set(applied.map((row) => row.name));

    let ran = 0;

    for (const file of files) {
      if (appliedSet.has(file)) {
        console.log(`Skip ${file} (already applied)`);
        continue;
      }

      const sql = readFileSync(join(migrationsDir, file), "utf8");
      console.log(`Applying ${file}...`);

      try {
        await db.unsafe(sql);
        await db`INSERT INTO _schema_migrations (name) VALUES (${file})`;
        console.log(`Applied ${file}`);
        ran++;
      } catch (err) {
        if (err.message?.includes("already exists")) {
          await db`INSERT INTO _schema_migrations (name) VALUES (${file}) ON CONFLICT DO NOTHING`;
          console.log(`Marked ${file} as applied (objects already exist)`);
          continue;
        }
        throw err;
      }
    }

    if (ran === 0) {
      console.log("All migrations are up to date.");
    } else {
      console.log(`Migration complete. Applied ${ran} file(s).`);
    }

    const columns = await db`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'leads' AND column_name IN ('call_status', 'call_status_at')
      ORDER BY column_name
    `;
    if (columns.length) {
      console.log("Leads call status columns:", columns.map((c) => c.column_name).join(", "));
    }
  } finally {
    await db.end();
  }
}

main().catch((err) => {
  console.error("Migration error:", err.message);
  process.exit(1);
});