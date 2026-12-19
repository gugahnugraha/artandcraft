import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { PublicUserDTO, UserRole } from "./types";

export const SESSION_COOKIE_NAME = "artandcraft_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 hari

let cachedDevSecret: string | null = null;

function getJwtSecret(): Uint8Array {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return new TextEncoder().encode(configured);
  }
  if (!cachedDevSecret) {
    // Deterministic dev fallback so hot-reloads keep the session alive locally
    cachedDevSecret = "dev-artandcraft-local-secret-change-in-production-2026";
  }
  return new TextEncoder().encode(cachedDevSecret);
}

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  phone: string | null;
  role: UserRole;
}

export async function signSessionToken(user: PublicUserDTO): Promise<string> {
  return new SignJWT({
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: user.role,
    creatorType: user.creatorType,
    isActive: user.isActive,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<PublicUserDTO | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.sub || typeof payload.email !== "string" || typeof payload.role !== "string") {
      return null;
    }
    const role =
      payload.role === "admin"
        ? "admin"
        : payload.role === "creator"
          ? "creator"
          : "customer";
    const creatorType =
      payload.creatorType === "digital_creator" || payload.creatorType === "artisan"
        ? payload.creatorType
        : null;
    return {
      id: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : payload.email,
      phone: typeof payload.phone === "string" ? payload.phone : null,
      role,
      creatorType,
      isActive: payload.isActive === false ? false : true,
    };
  } catch {
    return null;
  }
}

export async function getSessionUserFromRequest(
  request?: Request
): Promise<PublicUserDTO | null> {
  // Support Bearer token too (ready for future Android/iOS mobile clients)
  const authHeader = request?.headers.get("authorization");
  if (authHeader?.toLowerCase().startsWith("bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) {
      return verifySessionToken(bearer);
    }
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireAdmin(request?: Request): Promise<PublicUserDTO | null> {
  const user = await getSessionUserFromRequest(request);
  if (!user || user.role !== "admin") return null;
  return user;
}

export async function requireCreatorOrAdmin(
  request?: Request
): Promise<PublicUserDTO | null> {
  const user = await getSessionUserFromRequest(request);
  if (!user || !user.isActive) return null;
  if (user.role !== "creator" && user.role !== "admin") return null;
  return user;
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
