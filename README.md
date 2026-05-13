# mergetorch-sandbox

A small TypeScript service for testing MergeTorch end-to-end. Contains auth, billing, user management, and database layers designed to trigger MergeTorch scoring signals and default policies.

## Structure

```
app/
  auth/        JWT sessions and role-based permissions
  api/         User and billing request handlers
  config/      Environment configuration
  utils/       Logger
db/
  schema.ts    TypeScript types
  client.ts    PostgreSQL connection pool
supabase/
  migrations/  SQL schema migrations
tests/
  auth.test.ts Session and permissions tests
  users.test.ts Public user transformation test
```

## Setup

```bash
npm install
```

Set environment variables (do not commit real values):

```
DATABASE_URL=postgres://...
JWT_SECRET=at-least-32-random-characters
```

## Test

```bash
npm test
```

## PR test scenarios

See [TEST-SCENARIOS.md](./TEST-SCENARIOS.md) for 8 pre-designed PR scenarios with expected MergeTorch risk scores and policy hits.
