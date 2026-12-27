import 'server-only';
import { q, one } from './db';
import { ACHIEVEMENTS, byCode, levelFor, type Achievement, type Stat } from './achievements';

export type Stats = Record<Stat, number>;

export async function getStats(userId: string): Promise<Stats> {
  const r = await one<any>(
    `SELECT
      (SELECT count(*) FROM ratings WHERE user_id=$1)::int AS ratings,
      (SELECT count(*) FROM comments WHERE user_id=$1)::int AS comments,
      (SELECT count(*) FROM recipes WHERE author_id=$1 AND NOT hidden)::int AS recipes,
      (SELECT count(*) FROM tried WHERE user_id=$1)::int AS tried,
      (SELECT count(*) FROM saves WHERE user_id=$1)::int AS saves,
      (SELECT coalesce(sum(rating_count),0) FROM recipes WHERE author_id=$1)::int AS "ratingsReceived",
      (SELECT count(*) FROM comment_hearts h JOIN comments c ON c.id=h.comment_id WHERE c.user_id=$1 AND h.user_id<>$1)::int AS "heartsReceived",
      (SELECT count(DISTINCT r.section) FROM ratings x JOIN recipes r ON r.id=x.recipe_id WHERE x.user_id=$1)::int AS "sectionsRated",
      (SELECT count(*) FROM ratings x JOIN recipes r ON r.id=x.recipe_id WHERE x.user_id=$1 AND r.section='fitness')::int AS rate_fitness,
      (SELECT count(*) FROM ratings x JOIN recipes r ON r.id=x.recipe_id WHERE x.user_id=$1 AND r.section='sweet')::int AS rate_sweet,
      (SELECT count(*) FROM ratings x JOIN recipes r ON r.id=x.recipe_id WHERE x.user_id=$1 AND r.section='lunch')::int AS rate_lunch,
      (SELECT count(*) FROM ratings x JOIN recipes r ON r.id=x.recipe_id WHERE x.user_id=$1 AND r.section='appetizers')::int AS rate_appetizers,
      (SELECT count(*) FROM ratings x JOIN recipes r ON r.id=x.recipe_id WHERE x.user_id=$1 AND r.section='drinks')::int AS rate_drinks,
      (SELECT count(*) FROM ratings WHERE user_id=$1 AND stars=5)::int AS "fiveStars",
      (SELECT (bool_or(stars=5) AND bool_or(stars<=2))::int FROM ratings WHERE user_id=$1) AS honest,
      (SELECT count(*) FROM flags WHERE user_id=$1 AND flag='night-owl')::int AS "nightOwl",
      (SELECT count(*) FROM recipes WHERE author_id=$1 AND rating_count>=10 AND rating_sum::float/rating_count>=4.5)::int AS "crowdPleaser",
      (SELECT (member_no <= 100 AND role <> 'system')::int FROM users WHERE id=$1) AS "earlyBird",
      (SELECT (length(bio) > 0 AND avatar ? 'base')::int FROM users WHERE id=$1) AS profile`,
    [userId],
  );
  const streak = await currentStreak(userId);
  return { ...r, honest: r.honest ?? 0, streak } as Stats;
}

async function currentStreak(userId: string) {
  const days = await q<{ day: string }>(
    `SELECT day::text FROM activity_days WHERE user_id=$1 ORDER BY day DESC LIMIT 40`, [userId]);
  let best = 0, run = 0, prev: Date | null = null;
  // longest run among recent days (good enough for a 30-day badge)
  for (const { day } of days) {
    const d = new Date(day + 'T00:00:00Z');
    run = prev && prev.getTime() - d.getTime() === 864e5 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

export async function markActive(userId: string) {
  await q(`INSERT INTO activity_days (user_id, day) VALUES ($1, (now() AT TIME ZONE 'UTC')::date) ON CONFLICT DO NOTHING`, [userId]);
}

/** Awards anything newly earned and returns those achievements (for the celebration toast). */
export async function checkAchievements(userId: string): Promise<Achievement[]> {
  const who = await one<{ role: string }>('SELECT role FROM users WHERE id=$1', [userId]);
  if (!who || who.role === 'system') return []; // the house account doesn't collect badges
  const [stats, have] = await Promise.all([
    getStats(userId),
    q<{ code: string }>('SELECT code FROM user_achievements WHERE user_id=$1', [userId]),
  ]);
  const owned = new Set(have.map((h) => h.code));
  const fresh = ACHIEVEMENTS.filter((a) => !owned.has(a.code) && (stats[a.stat] ?? 0) >= a.goal);
  if (fresh.length) {
    await q(
      `INSERT INTO user_achievements (user_id, code) SELECT $1, unnest($2::text[]) ON CONFLICT DO NOTHING`,
      [userId, fresh.map((a) => a.code)],
    );
  }
  return fresh;
}

export async function xpFor(userId: string, stats?: Stats) {
  const s = stats ?? (await getStats(userId));
  const codes = await q<{ code: string }>('SELECT code FROM user_achievements WHERE user_id=$1', [userId]);
  const badgeXp = codes.reduce((t, c) => t + (byCode.get(c.code)?.xp ?? 0), 0);
  return s.ratings * 5 + s.comments * 3 + s.tried * 10 + s.recipes * 25 + badgeXp;
}

export async function profileProgress(userId: string) {
  const stats = await getStats(userId);
  const earned = await q<{ code: string; earned_at: string }>(
    'SELECT code, earned_at FROM user_achievements WHERE user_id=$1 ORDER BY earned_at DESC', [userId]);
  const xp = await xpFor(userId, stats);
  return { stats, earned, level: levelFor(xp) };
}
