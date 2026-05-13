import { query } from "../../db/client";
import { requirePermission } from "../auth/permissions";
import type { SessionUser } from "../auth/session";
import type { User } from "../../db/schema";

type PublicUser = Omit<User, "password_hash">;

function toPublicUser(user: User): PublicUser {
  const { password_hash: _, ...rest } = user;
  return rest;
}

export async function getUser(
  actor: SessionUser,
  userId: string
): Promise<PublicUser | null> {
  requirePermission(actor, "users:read");

  const rows = await query<User>(
    "SELECT * FROM users WHERE id = $1 AND status != 'deleted'",
    [userId]
  );
  const user = rows[0];
  return user ? toPublicUser(user) : null;
}

export async function updateUser(
  actor: SessionUser,
  userId: string,
  updates: Partial<Pick<User, "email" | "display_name">>
): Promise<PublicUser> {
  requirePermission(actor, "users:write");

  const fields: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (updates.email !== undefined) {
    fields.push(`email = $${idx++}`);
    values.push(updates.email);
  }
  if (updates.display_name !== undefined) {
    fields.push(`display_name = $${idx++}`);
    values.push(updates.display_name);
  }

  if (fields.length === 0) {
    const existing = await getUser(actor, userId);
    if (!existing) throw new Error("User not found");
    return existing;
  }

  fields.push(`updated_at = NOW()`);
  values.push(userId);

  const rows = await query<User>(
    `UPDATE users SET ${fields.join(", ")} WHERE id = $${idx} AND status != 'deleted' RETURNING *`,
    values
  );

  const updated = rows[0];
  if (!updated) throw new Error("User not found");
  return toPublicUser(updated);
}

export async function deleteUser(actor: SessionUser, userId: string): Promise<void> {
  requirePermission(actor, "users:delete");

  await query(
    "UPDATE users SET status = 'deleted', updated_at = NOW() WHERE id = $1",
    [userId]
  );
}
