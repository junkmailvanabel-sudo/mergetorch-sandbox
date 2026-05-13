import { query } from "../../db/client";
import { requirePermission } from "../auth/permissions";
import type { SessionUser } from "../auth/session";
import type { Subscription } from "../../db/schema";

export async function getSubscription(
  actor: SessionUser
): Promise<Subscription | null> {
  requirePermission(actor, "billing:read");

  const rows = await query<Subscription>(
    "SELECT * FROM subscriptions WHERE organization_id = $1",
    [actor.organizationId]
  );
  return rows[0] ?? null;
}

export async function cancelSubscription(actor: SessionUser): Promise<void> {
  requirePermission(actor, "billing:write");

  await query(
    `UPDATE subscriptions
     SET status = 'canceled', canceled_at = NOW(), updated_at = NOW()
     WHERE organization_id = $1 AND status = 'active'`,
    [actor.organizationId]
  );
}
