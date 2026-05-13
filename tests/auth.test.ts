import { describe, it, expect, beforeAll } from "vitest";
import { createSession, verifySession, extractBearerToken } from "../app/auth/session";
import { can, requirePermission, PermissionDeniedError } from "../app/auth/permissions";
import type { SessionUser } from "../app/auth/session";

beforeAll(() => {
  process.env.JWT_SECRET = "test-secret-at-least-32-chars-long!!";
});

const baseUser: SessionUser = {
  id: "user-1",
  email: "test@example.com",
  organizationId: "org-1",
  role: "member"
};

describe("createSession / verifySession", () => {
  it("round-trips a valid session", () => {
    const token = createSession(baseUser);
    const result = verifySession(token);
    expect(result).toMatchObject(baseUser);
  });

  it("returns null for a tampered payload", () => {
    const token = createSession(baseUser);
    const [header, payload, sig] = token.split(".");
    const tampered = Buffer.from(JSON.stringify({ ...baseUser, role: "admin" })).toString("base64");
    expect(verifySession(`${header}.${tampered}.${sig}`)).toBeNull();
  });

  it("returns null for an expired session", () => {
    const token = createSession(baseUser, -1);
    expect(verifySession(token)).toBeNull();
  });

  it("returns null for a malformed token", () => {
    expect(verifySession("not.a.token.at.all")).toBeNull();
    expect(verifySession("")).toBeNull();
  });
});

describe("extractBearerToken", () => {
  it("extracts a token from a valid Authorization header", () => {
    expect(extractBearerToken("Bearer my-token")).toBe("my-token");
  });

  it("returns null for missing or malformed headers", () => {
    expect(extractBearerToken(undefined)).toBeNull();
    expect(extractBearerToken("Basic abc123")).toBeNull();
    expect(extractBearerToken("Bearer ")).toBeNull();
  });
});

describe("permissions", () => {
  it("admin can do everything", () => {
    const admin: SessionUser = { ...baseUser, role: "admin" };
    expect(can(admin, "admin:all")).toBe(true);
    expect(can(admin, "users:delete")).toBe(true);
    expect(can(admin, "billing:write")).toBe(true);
  });

  it("viewer can only read users", () => {
    const viewer: SessionUser = { ...baseUser, role: "viewer" };
    expect(can(viewer, "users:read")).toBe(true);
    expect(can(viewer, "users:write")).toBe(false);
    expect(can(viewer, "billing:read")).toBe(false);
  });

  it("requirePermission throws PermissionDeniedError when unauthorized", () => {
    const viewer: SessionUser = { ...baseUser, role: "viewer" };
    expect(() => requirePermission(viewer, "users:delete")).toThrow(PermissionDeniedError);
  });

  it("requirePermission does not throw when authorized", () => {
    const member: SessionUser = { ...baseUser, role: "member" };
    expect(() => requirePermission(member, "users:read")).not.toThrow();
  });
});
