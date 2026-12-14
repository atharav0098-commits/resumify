import { ensureSchema, getPool } from "@/db";
import { hashPassword, isJsonRequest, normalizeEmail, startSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!isJsonRequest(req)) return Response.json({ error: "Bad request" }, { status: 415 });
  const body = (await req.json().catch(() => null)) as { email?: unknown; password?: unknown } | null;
  const email = normalizeEmail(body?.email);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email) return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  if (password.length < 8 || password.length > 200)
    return Response.json({ error: "Password must be at least 8 characters." }, { status: 400 });

  try {
    await ensureSchema();
    const hash = await hashPassword(password);
    const { rows } = await getPool().query(
      "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email",
      [email, hash],
    );
    await startSession(rows[0].id);
    return Response.json({ user: { id: rows[0].id, email: rows[0].email } });
  } catch (err) {
    if ((err as { code?: string }).code === "23505")
      return Response.json({ error: "An account with this email already exists." }, { status: 409 });
    console.error("signup failed", err);
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
