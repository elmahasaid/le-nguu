// app/api/auth/me/route.ts : qui est connecté ?
import { getUser } from "../../../lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({ user: await getUser() });
}
