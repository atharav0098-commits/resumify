import { ensureSchema, getPool } from "@/db";
import { isJsonRequest, normalizeEmail, startSession, verifyPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

const GENERIC = "Invalid email or password.";

export async function POST(req: Request) {
  if (!isJsonRequest(req)) return Response.json({ error: "Bad request" }, { status: 415 });
  const body = (await req.json().catch(() => null)) as { email?: unknown; password?: unknown } | null;
  const email = normalizeEmail(body?.email);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || !password) return Response.json({ error: GENERIC }, { status: 401 });

  try {
    await ensureSchema();
    const { rows } = await getPool().query(
      "SELECT id, email, password_hash FROM users WHERE email = $1",
      [email],
    );
    const user = rows[0];
    if (!user || !(await verifyPassword(password, user.password_hash)))
      return Response.json({ error: GENERIC }, { status: 401 });
    await startSession(user.id);
    return Response.json({ user: { id: user.id, email: user.email } });
  } catch (err) {
    console.error("login failed", err);
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
