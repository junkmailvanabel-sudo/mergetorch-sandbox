function require(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
}

export const config = {
  database: {
    url: require("DATABASE_URL")
  },
  auth: {
    jwtSecret: require("JWT_SECRET")
  },
  server: {
    port: parseInt(process.env.PORT ?? "3000", 10)
  }
} as const;
