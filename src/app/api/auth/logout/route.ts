import { endSession, isJsonRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!isJsonRequest(req)) return Response.json({ error: "Bad request" }, { status: 415 });
  try {
    await endSession();
  } catch (err) {
    console.error("logout failed", err);
  }
  return Response.json({ ok: true });
}
