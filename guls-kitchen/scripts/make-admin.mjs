// Gives a member admin powers. Usage: npm run make-admin -- yourhandle
import pg from 'pg';
import './load-env.mjs';
const handle = (process.argv[2] || '').replace(/^@/, '');
if (!handle) { console.error('Usage: npm run make-admin -- <handle>'); process.exit(1); }
const url = process.env.DATABASE_URL;
const ssl = process.env.DATABASE_SSL === 'false' || /localhost|127\.0\.0\.1|@db[:/]/.test(url) ? false : { rejectUnauthorized: false };
const client = new pg.Client({ connectionString: url, ssl });
await client.connect();
const r = await client.query(`UPDATE users SET role='admin' WHERE lower(handle)=lower($1) AND role <> 'system' RETURNING handle`, [handle]);
await client.end();
console.log(r.rowCount ? `✔ @${r.rows[0].handle} is now an admin` : `No member called @${handle}`);
