// app/api/auth/google/route.ts
// Reçoit le jeton Google du navigateur, le vérifie, puis ouvre la session.
import { createRemoteJWKSet, jwtVerify } from "jose";
import { creerSession } from "../../../lib/session";

const clesGoogle = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

export async function POST(req: Request) {
  try {
    const { credential } = await req.json();
    const { payload } = await jwtVerify(credential, clesGoogle, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    });
    if (!payload.email || payload.email_verified !== true)
      return Response.json({ error: "Adresse non vérifiée" }, { status: 401 });

    const user = {
      email: String(payload.email),
      name: String(payload.name ?? payload.email),
      picture: payload.picture as string | undefined,
    };
    await creerSession(user);
    return Response.json({ user });
  } catch (e) {
    console.error("Connexion Google refusée", e);
    return Response.json({ error: "Connexion refusée" }, { status: 401 });
  }
}
