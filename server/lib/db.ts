import mysql, { type Pool } from "mysql2/promise";

const globalForDb = globalThis as unknown as { sipemaPool?: Pool };

function createPool(): Pool {
  return mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT ?? 10),
    queueLimit: 0,
    timezone: "Z",
  });
}

export const pool: Pool = globalForDb.sipemaPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalForDb.sipemaPool = pool;
}

export default pool;
