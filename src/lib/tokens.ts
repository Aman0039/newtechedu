import { SignJWT, jwtVerify, type JWTPayload } from "jose";

/** Signed, expiring tokens. The audience stops one kind of token being used as another. */
type Audience = "admin-session" | "pdf-download" | "pdf-access";

function key() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must be set to at least 32 characters");
  return new TextEncoder().encode(secret);
}

export const signToken = (audience: Audience, payload: JWTPayload, expiresIn: string) =>
  new SignJWT(payload).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setAudience(audience).setExpirationTime(expiresIn).sign(key());

export async function readToken(audience: Audience, token: string | undefined) {
  if (!token) return null;
  try {
    return (await jwtVerify(token, key(), { audience, algorithms: ["HS256"] })).payload;
  } catch {
    return null;
  }
}
