import pg from 'pg';
import dotenv from 'dotenv';

const { Pool } = pg;

const pool = new Pool({
  user: 'your-username',
  host: 'localhost',
  database: 'your-database',
  password: 'your-password',
  port: 5432,
});

export default pool;