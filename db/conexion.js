import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;

const usarSsl =
  process.env.DB_SSL === 'true' ||
  Boolean(process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('localhost'));

const configPool = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: usarSsl ? { rejectUnauthorized: false } : false,
    }
  : {
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5433,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'selector_lugares',
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    };

const pool = new Pool(configPool);

pool.on('error', (err) => {
  console.error('Error inesperado en el cliente de PostgreSQL:', err);
});

export default pool;