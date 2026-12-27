// Creates or updates the database tables. Usage: npm run db:migrate
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import './load-env.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const sql = fs.readFileSync(path.join(here, '..', 'db', 'schema.sql'), 'utf8');
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: sslFor(process.env.DATABASE_URL) });
await client.connect();
await client.query(sql);
await client.end();
console.log('✔ Database schema is up to date');

function sslFor(url = '') {
  if (process.env.DATABASE_SSL === 'false') return false;
  return /localhost|127\.0\.0\.1|@db[:/]/.test(url) ? false : { rejectUnauthorized: false };
}
