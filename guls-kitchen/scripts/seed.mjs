// Adds the Gul's Kitchen house account and the 125 starter recipes.
// Safe to run again: recipes that already exist (same slug) are skipped.
import pg from 'pg';
import './load-env.mjs';
import fitness from '../db/recipes/fitness.mjs';
import sweet from '../db/recipes/sweet.mjs';
import lunch from '../db/recipes/lunch.mjs';
import appetizers from '../db/recipes/appetizers.mjs';
import drinks from '../db/recipes/drinks.mjs';

const COLORS = { fitness: 'mint', sweet: 'pink', lunch: 'butter', appetizers: 'peach', drinks: 'sky' };
const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-');

const url = process.env.DATABASE_URL;
const ssl = process.env.DATABASE_SSL === 'false' || /localhost|127\.0\.0\.1|@db[:/]/.test(url) ? false : { rejectUnauthorized: false };
const client = new pg.Client({ connectionString: url, ssl });
await client.connect();

const house = await client.query(
  `INSERT INTO users (handle, display_name, bio, role, avatar)
   VALUES ('gulskitchen', 'Gul''s Kitchen', $1, 'system', $2)
   ON CONFLICT ((lower(handle))) DO UPDATE SET display_name = EXCLUDED.display_name, avatar = EXCLUDED.avatar
   RETURNING id`,
  [
    'The house kitchen. We picked 125 well-loved recipes from around the web to get the party started. Each one links to the page that inspired it.',
    JSON.stringify({ base: 'panda', color: 'peach', eyes: 'sparkle', mouth: 'open', acc: 'chef', blush: true }),
  ],
);
const authorId = house.rows[0].id;

let added = 0;
const sections = { fitness, sweet, lunch, appetizers, drinks };
for (const [section, list] of Object.entries(sections)) {
  // insert in reverse so the first recipe in each file is the newest
  for (let i = list.length - 1; i >= 0; i--) {
    const r = list[i];
    const slug = slugify(r.title);
    const res = await client.query(
      `INSERT INTO recipes (slug, author_id, section, title, description, emoji, color, minutes, serves, level,
                            ingredients, steps, source_name, source_url, is_seed, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,true, now() - ($15 || ' minutes')::interval)
       ON CONFLICT (slug) DO NOTHING`,
      [slug, authorId, section, r.title, r.desc, r.emoji, COLORS[section], r.time, r.serves, r.level,
       JSON.stringify(r.ing), JSON.stringify(r.steps), r.src[0], r.src[1], String(i * 7 + Object.keys(sections).indexOf(section))],
    );
    added += res.rowCount;
  }
}
await client.end();
console.log(`✔ Seed done: ${added} new recipes added (125 total in the starter set)`);
