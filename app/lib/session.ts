// app/lib/session.ts
// Session de connexion : un cookie signé (JWT), illisible par le JavaScript du navigateur.
import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const COOKIE = "nguu_session";
const DUREE = 60 * 60 * 24 * 30; // 30 jours

export type SessionUser = { email: string; name: string; picture?: string };

const cle = () => {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) throw new Error("AUTH_SECRET manquant ou trop court dans .env.local");
  return new TextEncoder().encode(secret);
};

export async function creerSession(user: SessionUser) {
  const jeton = await new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${DUREE}s`)
    .sign(cle());
  const jar = await cookies();
  jar.set(COOKIE, jeton, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DUREE,
  });
}

export async function supprimerSession() {
  (await cookies()).delete(COOKIE);
}

/** Renvoie l'utilisateur connecté, ou null. À appeler dans les routes /api protégées. */
export async function getUser(): Promise<SessionUser | null> {
  try {
    const jeton = (await cookies()).get(COOKIE)?.value;
    if (!jeton) return null;
    const { payload } = await jwtVerify(jeton, cle());
    return { email: String(payload.email), name: String(payload.name ?? ""), picture: payload.picture as string | undefined };
  } catch {
    return null;
  }
}
