import crypto from "crypto";

export type SessionUser = {
  id: string;
  email: string;
  organizationId: string;
  role: "admin" | "member" | "viewer";
};

type SessionPayload = SessionUser & { exp: number; iat: number };

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not configured");
  return secret;
}

function base64url(input: Buffer | string): string {
  const buf = typeof input === "string" ? Buffer.from(input) : input;
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}

function sign(data: string, secret: string): string {
  return base64url(crypto.createHmac("sha256", secret).update(data).digest());
}

export function createSession(user: SessionUser, expiresInSeconds = 86400): string {
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64url(
    JSON.stringify({
      ...user,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + expiresInSeconds
    })
  );
  const signature = sign(`${header}.${payload}`, jwtSecret());
  return `${header}.${payload}.${signature}`;
}

export function verifySession(token: string): SessionUser | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [header, payload, signature] = parts;
  const expected = sign(`${header}.${payload}`, jwtSecret());

  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    return null;
  }

  let parsed: SessionPayload;
  try {
    parsed = JSON.parse(Buffer.from(payload, "base64").toString("utf8"));
  } catch {
    return null;
  }

  if (parsed.exp < Math.floor(Date.now() / 1000)) {
    return null;
  }

  return {
    id: parsed.id,
    email: parsed.email,
    organizationId: parsed.organizationId,
    role: parsed.role
  };
}

export function extractBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}
// out of scope auth/session change do 14 mei 2026 20:28:59 CEST
// MergeTorch scope test do 14 mei 2026 21:33:28 CEST
// MergeTorch scope test do 14 mei 2026 21:35:24 CEST
