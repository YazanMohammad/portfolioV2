type EnvName = "DATABASE_URL" | "ADMIN_PASSWORD_HASH" | "SESSION_SECRET" | "SITE_ORIGIN";

export function env(name: EnvName): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

export function isLocalHttp(): boolean {
  return env("SITE_ORIGIN").startsWith("http://localhost");
}
