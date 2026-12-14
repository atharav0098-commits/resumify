import { ensureSchema, getPool } from "@/db";
import { getSessionUser, isJsonRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 4_000_000; // stay under Vercel's 4.5 MB request limit
const MAX_RESUMES = 50;

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return Response.json({ error: "Not signed in" }, { status: 401 });
    const { rows } = await getPool().query(
      "SELECT data FROM resumes WHERE user_id = $1 ORDER BY updated_at DESC",
      [user.id],
    );
    return Response.json({ resumes: rows.map((r) => r.data) });
  } catch (err) {
    console.error("load resumes failed", err);
    return Response.json({ error: "Could not load resumes" }, { status: 500 });
  }
}

/** Replaces the signed-in user's resume set with the one sent. */
export async function PUT(req: Request) {
  if (!isJsonRequest(req)) return Response.json({ error: "Bad request" }, { status: 415 });
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > MAX_BODY_BYTES) return Response.json({ error: "Too large" }, { status: 413 });

  const user = await getSessionUser().catch(() => null);
  if (!user) return Response.json({ error: "Not signed in" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { resumes?: unknown } | null;
  const list = body?.resumes;
  if (!Array.isArray(list) || list.length > MAX_RESUMES)
    return Response.json({ error: "Invalid payload" }, { status: 400 });

  const valid = list.filter(
    (r): r is { id: string; updatedAt?: number } =>
      !!r && typeof r === "object" && typeof (r as { id?: unknown }).id === "string",
  );
  if (valid.length !== list.length)
    return Response.json({ error: "Invalid resume" }, { status: 400 });

  const client = await getPool().connect();
  try {
    await ensureSchema();
    await client.query("BEGIN");
    for (const r of valid) {
      await client.query(
        `INSERT INTO resumes (user_id, id, data, updated_at)
         VALUES ($1, $2, $3::jsonb, $4)
         ON CONFLICT (user_id, id)
         DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`,
        [user.id, r.id, JSON.stringify(r), typeof r.updatedAt === "number" ? r.updatedAt : Date.now()],
      );
    }
    await client.query("DELETE FROM resumes WHERE user_id = $1 AND NOT (id = ANY($2::text[]))", [
      user.id,
      valid.map((r) => r.id),
    ]);
    await client.query("COMMIT");
    return Response.json({ ok: true });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("save resumes failed", err);
    return Response.json({ error: "Could not save" }, { status: 500 });
  } finally {
    client.release();
  }
}
