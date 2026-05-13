export type User = {
  id: string;
  email: string;
  display_name: string | null;
  password_hash: string;
  status: "active" | "deleted";
  organization_id: string;
  created_at: string;
  updated_at: string;
};

export type Organization = {
  id: string;
  name: string;
  slug: string;
  created_at: string;
  updated_at: string;
};

export type Membership = {
  id: string;
  user_id: string;
  organization_id: string;
  role: "admin" | "member" | "viewer";
  created_at: string;
};

export type Subscription = {
  id: string;
  organization_id: string;
  status: "active" | "canceled" | "past_due";
  plan: "free" | "pro" | "enterprise";
  canceled_at: string | null;
  created_at: string;
  updated_at: string;
};
