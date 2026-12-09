import postgres from "postgres";

export function testDb() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL must point at a disposable test database");
  return postgres(url, { max: 1, prepare: false, onnotice: () => {} });
}
