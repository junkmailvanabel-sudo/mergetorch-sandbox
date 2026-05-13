import { describe, it, expect } from "vitest";

// Verify that the public user transformation never leaks password_hash.
// This test uses the transform logic directly without hitting a database.

type User = {
  id: string;
  email: string;
  display_name: string | null;
  password_hash: string;
  status: "active" | "deleted";
  organization_id: string;
  created_at: string;
  updated_at: string;
};

function toPublicUser(user: User): Omit<User, "password_hash"> {
  const { password_hash: _, ...rest } = user;
  return rest;
}

const rawUser: User = {
  id: "user-1",
  email: "alice@example.com",
  display_name: "Alice",
  password_hash: "$argon2id$v=19$m=65536,t=2,p=1$...",
  status: "active",
  organization_id: "org-1",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z"
};

describe("toPublicUser", () => {
  it("strips password_hash from the response", () => {
    const result = toPublicUser(rawUser);
    expect(result).not.toHaveProperty("password_hash");
  });

  it("preserves all other user fields", () => {
    const result = toPublicUser(rawUser);
    expect(result.id).toBe(rawUser.id);
    expect(result.email).toBe(rawUser.email);
    expect(result.display_name).toBe(rawUser.display_name);
    expect(result.status).toBe(rawUser.status);
  });
});
