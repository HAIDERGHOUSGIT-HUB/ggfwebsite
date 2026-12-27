import 'server-only';
import { currentUser, isBanned, type User } from './auth';
import { untilText } from './util';
import { byCode, type Achievement } from './achievements';

export type Result<T = {}> = ({ ok: true } & T & { earned?: EarnedLite[] }) | { ok: false; error: string; earned?: EarnedLite[] };
export type EarnedLite = { code: string; name: string; icon: string; tier: number; desc: string };

export const lite = (list: Achievement[]): EarnedLite[] => list.map((a) => ({ code: a.code, name: a.name, icon: a.icon, tier: a.tier, desc: a.desc }));
export { byCode };

/** Signed in and not on a time-out, or an error message for the UI. */
export async function activeUser(): Promise<{ user: User } | { error: string }> {
  const user = await currentUser();
  if (!user) return { error: 'Please log in first.' };
  if (isBanned(user)) return { error: `You're on a time-out for about ${untilText(user.banned_until!)}.` };
  return { user };
}
