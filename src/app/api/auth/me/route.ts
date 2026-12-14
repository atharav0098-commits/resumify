import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getSessionUser();
    return Response.json({ user });
  } catch {
    // Database not configured or unreachable: behave as signed-out.
    return Response.json({ user: null });
  }
}
