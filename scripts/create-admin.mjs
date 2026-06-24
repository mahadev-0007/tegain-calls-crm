/**
 * Creates admin via Supabase Auth signup API, then confirms email + sets admin role.
 * Requires SUPABASE_DB_PASSWORD and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in env.
 */
import postgres from "postgres";

const projectRef = "indzklwtmhppfhmrkqzv";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const dbPassword = process.env.SUPABASE_DB_PASSWORD;
const adminEmail = "team@tegain.com";
const adminPassword = "TegainCRM@2026";
const adminName = "Tegain Team";

if (!dbPassword || !publishableKey || !supabaseUrl) {
  console.error("Missing required env vars");
  process.exit(1);
}

const dbUrl = `postgresql://postgres.${projectRef}:${encodeURIComponent(dbPassword)}@aws-1-ap-south-1.pooler.supabase.com:5432/postgres`;
const sql = postgres(dbUrl, { ssl: "require", max: 1, prepare: false });

try {
  const existing = await sql`SELECT id FROM auth.users WHERE email = ${adminEmail}`;

  if (!existing.length) {
    const res = await fetch(`${supabaseUrl}/auth/v1/signup`, {
      method: "POST",
      headers: {
        apikey: publishableKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: adminEmail,
        password: adminPassword,
        data: { full_name: adminName },
      }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.msg || body.error || "Signup failed");
    console.log("User created via Auth API");
  }

  await sql`UPDATE auth.users SET email_confirmed_at = now() WHERE email = ${adminEmail}`;
  await sql`
    UPDATE team_members
    SET role = 'admin', full_name = ${adminName}, is_active = true
    WHERE id = (SELECT id FROM auth.users WHERE email = ${adminEmail})
  `;
  console.log("Admin ready:", adminEmail);
} catch (err) {
  console.error("Error:", err.message);
  process.exit(1);
} finally {
  await sql.end();
}