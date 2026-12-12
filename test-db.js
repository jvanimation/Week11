import pool from './pool.js';
import dotenv from 'dotenv';

dotenv.config();

const { pool } = pg;

pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Error executing query', err);
  } else {
    console.log('Database connection successful:', res.rows[0]);
  }
  pool.end();
});