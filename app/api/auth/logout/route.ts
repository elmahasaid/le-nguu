// app/api/auth/logout/route.ts
import { supprimerSession } from "../../../lib/session";

export async function POST() {
  await supprimerSession();
  return Response.json({ ok: true });
}
