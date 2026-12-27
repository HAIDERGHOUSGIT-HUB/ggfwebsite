import 'server-only';
import { q, one } from './db';

// Words and phrases that mark a comment as spam. Add your own with the
// BLOCKED_WORDS env var (comma separated), e.g. BLOCKED_WORDS=casino,promo code
const DEFAULT_BLOCKED = [
  'free money', 'crypto giveaway', 'click here', 'whatsapp me', 'dm me on telegram', 'earn $',
  'make money fast', 'work from home and earn', 'buy followers', 'cheap viagra', 'onlyfans',
  'double your bitcoin', 'investment opportunity', 'send me a message on telegram',
];
const blocked = () => [
  ...DEFAULT_BLOCKED,
  ...(process.env.BLOCKED_WORDS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean),
];

export const LIMITS = {
  maxLength: 1000,
  maxLinks: 2,
  floodCount: 5,          // more than this many comments...
  floodWindowSec: 120,    // ...inside this many seconds is flooding
  strikesToBan: 3,        // this many spam strikes in 24h triggers a temporary ban
  reportsToHide: 3,       // a comment reported by this many people is hidden for review
};

/** Escalating ban lengths: 1st ban 1 hour, then 24 hours, 7 days, 30 days. */
const BAN_STEPS_HOURS = [1, 24, 24 * 7, 24 * 30];

export type SpamVerdict = { ok: true } | { ok: false; reason: string; message: string };

export async function checkComment(userId: string, body: string): Promise<SpamVerdict> {
  const text = body.trim();
  const lower = text.toLowerCase();
  if (!text) return { ok: false, reason: 'empty', message: 'Your comment is empty.' };
  if (text.length > LIMITS.maxLength) return { ok: false, reason: 'too-long', message: `Comments can be up to ${LIMITS.maxLength} characters.` };

  const spam = (reason: string, message: string) => ({ ok: false as const, reason, message, strike: true });

  const links = (text.match(/https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|xyz|ru|io|ly|link|top)\b/gi) || []).length;
  if (links > LIMITS.maxLinks) return strike(userId, spam('links', 'That looks like link spam.'), text);
  if (/(.)\1{11,}/.test(text) || /(\b\w+\b)(\s+\1\b){5,}/i.test(text))
    return strike(userId, spam('repeat', 'That comment repeats itself a lot.'), text);
  const letters = text.replace(/[^a-zA-Z]/g, '');
  if (letters.length > 20 && letters.replace(/[^A-Z]/g, '').length / letters.length > 0.75)
    return strike(userId, spam('shouting', 'Please don\'t shout in ALL CAPS.'), text);
  if (blocked().some((w) => lower.includes(w)))
    return strike(userId, spam('blocked-words', 'That comment contains words we treat as spam.'), text);

  const recent = await q<{ body: string; age: number }>(
    `SELECT body, extract(epoch FROM now()-created_at)::int AS age FROM comments
      WHERE user_id=$1 AND created_at > now() - interval '30 minutes' ORDER BY created_at DESC LIMIT 20`, [userId]);
  if (recent.some((c) => c.body.trim().toLowerCase() === lower))
    return strike(userId, spam('duplicate', 'You already posted that comment.'), text);
  if (recent.filter((c) => c.age < LIMITS.floodWindowSec).length >= LIMITS.floodCount)
    return strike(userId, spam('flood', 'Whoa, slow down! That\'s a lot of comments very fast.'), text);

  return { ok: true };
}

async function strike(userId: string, v: { ok: false; reason: string; message: string }, excerpt: string): Promise<SpamVerdict> {
  await q('INSERT INTO strikes (user_id, reason, excerpt) VALUES ($1,$2,$3)', [userId, v.reason, excerpt.slice(0, 200)]);
  const r = await one<{ n: number }>(
    `SELECT count(*)::int AS n FROM strikes s WHERE s.user_id=$1 AND s.created_at > now() - interval '24 hours'
       AND s.created_at > coalesce((SELECT max(created_at) FROM bans b WHERE b.user_id=$1), '-infinity')`, [userId]);
  const n = r?.n ?? 0;
  if (n >= LIMITS.strikesToBan) {
    const until = await autoBan(userId, `Spam in comments (${v.reason})`);
    return { ok: false, reason: v.reason, message: `${v.message} You've been given a time-out until ${until.toUTCString()}.` };
  }
  const left = LIMITS.strikesToBan - n;
  return { ok: false, reason: v.reason, message: `${v.message} Warning: ${left} more and you'll get a temporary ban.` };
}

export async function autoBan(userId: string, reason: string) {
  const prev = await one<{ n: number }>('SELECT count(*)::int AS n FROM bans WHERE user_id=$1', [userId]);
  const hours = BAN_STEPS_HOURS[Math.min(prev?.n ?? 0, BAN_STEPS_HOURS.length - 1)];
  return banUser(userId, reason, hours, null);
}

export async function banUser(userId: string, reason: string, hours: number, byUser: string | null) {
  const until = new Date(Date.now() + hours * 3600e3);
  await q('UPDATE users SET banned_until=$2, ban_reason=$3 WHERE id=$1 AND role NOT IN (\'admin\',\'system\')', [userId, until, reason]);
  await q('INSERT INTO bans (user_id, reason, until, by_user) VALUES ($1,$2,$3,$4)', [userId, reason, until, byUser]);
  return until;
}

export async function liftBan(userId: string) {
  await q('UPDATE users SET banned_until=NULL, ban_reason=NULL WHERE id=$1', [userId]);
  await q('UPDATE bans SET lifted=true WHERE user_id=$1 AND until > now()', [userId]);
}
