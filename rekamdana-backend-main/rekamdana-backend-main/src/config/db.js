import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pkg;

// Cek apakah database yang dipakai adalah database lokal
const isLocalDatabase = process.env.DATABASE_URL
  ? process.env.DATABASE_URL.includes("localhost") ||
    process.env.DATABASE_URL.includes("127.0.0.1")
  : process.env.DB_HOST === "localhost" ||
    process.env.DB_HOST === "127.0.0.1";

// Singleton pool
let pool;

if (!global._pgPool) {
  const poolConfig = process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: isLocalDatabase
          ? false
          : {
              rejectUnauthorized: false,
            },
        max: 5,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000,
      }
    : {
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        database: process.env.DB_NAME,
        ssl: false,
        max: 5,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000,
      };

  global._pgPool = new Pool(poolConfig);
}

pool = global._pgPool;

export default pool;
