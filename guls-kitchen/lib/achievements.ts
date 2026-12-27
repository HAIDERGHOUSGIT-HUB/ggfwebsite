// The achievement catalogue and the engine that awards them.
// Tiers: 1 bronze, 2 silver, 3 gold, 4 diamond, 5 rainbow.
export type Stat =
  | 'ratings' | 'comments' | 'recipes' | 'tried' | 'saves' | 'ratingsReceived' | 'heartsReceived'
  | 'sectionsRated' | 'rate_fitness' | 'rate_sweet' | 'rate_lunch' | 'rate_appetizers' | 'rate_drinks'
  | 'streak' | 'profile' | 'earlyBird' | 'honest' | 'nightOwl' | 'crowdPleaser' | 'fiveStars';

export type Achievement = {
  code: string; name: string; desc: string; icon: string; group: string;
  stat: Stat; goal: number; tier: 1 | 2 | 3 | 4 | 5; xp: number; secret?: boolean;
};

const TIER_PLAN: Record<number, number[]> = { 1: [1], 2: [1, 3], 3: [1, 3, 4], 4: [1, 2, 3, 5], 5: [1, 2, 3, 4, 5] };
export const TIER_XP = [0, 10, 25, 60, 120, 250];
const ladder = (group: string, stat: Stat, rungs: [string, string, string, number, string][]): Achievement[] =>
  rungs.map(([code, name, icon, goal, desc], i) => {
    const tier = TIER_PLAN[rungs.length][i] as Achievement['tier'];
    return { code, name, icon, goal, desc, group, stat, tier, xp: TIER_XP[tier] };
  });

export const ACHIEVEMENTS: Achievement[] = [
  ...ladder('Rating', 'ratings', [
    ['rater', 'Rater', '⭐', 1, 'Rate your very first recipe.'],
    ['taste-buddy', 'Taste Buddy', '😋', 10, 'Rate 10 recipes.'],
    ['flavor-scout', 'Flavor Scout', '🔍', 25, 'Rate 25 recipes.'],
    ['seasoned-judge', 'Seasoned Judge', '🧂', 50, 'Rate 50 recipes.'],
    ['critique', 'Critique', '🎩', 101, 'Rate more than a hundred recipes. A true connoisseur.'],
  ]),
  ...ladder('Cooking', 'tried', [
    ['brave-bite', 'Brave Bite', '🍴', 1, 'Tap "I made this!" on a recipe you cooked.'],
    ['kitchen-explorer', 'Kitchen Explorer', '🧭', 10, 'Cook 10 different recipes.'],
    ['adventurous-eater', 'Adventurous Eater', '🌶️', 25, 'Cook 25 different recipes.'],
    ['taste-traveller', 'Taste Traveller', '🌍', 75, 'Cook 75 different recipes.'],
  ]),
  ...ladder('Chef', 'recipes', [
    ['first-dish', 'First Dish', '🍳', 1, 'Share your first recipe.'],
    ['home-cook', 'Home Cook', '🏡', 5, 'Share 5 recipes.'],
    ['sous-chef', 'Sous Chef', '🔪', 15, 'Share 15 recipes.'],
    ['head-chef', 'Head Chef', '👩‍🍳', 30, 'Share 30 recipes.'],
    ['mochi-michelin', 'Michelin Mochi', '🌟', 60, 'Share 60 recipes. Legendary.'],
  ]),
  ...ladder('Chatting', 'comments', [
    ['first-words', 'First Words', '💬', 1, 'Leave your first comment.'],
    ['chatterbox', 'Chatterbox', '🗨️', 10, 'Leave 10 comments.'],
    ['table-talker', 'Table Talker', '🍽️', 50, 'Leave 50 comments.'],
    ['storyteller', 'Kitchen Storyteller', '📖', 200, 'Leave 200 comments.'],
  ]),
  ...ladder('Fame', 'ratingsReceived', [
    ['getting-noticed', 'Getting Noticed', '👀', 10, 'Your recipes get 10 ratings in total.'],
    ['fan-favourite', 'Fan Favourite', '💖', 50, 'Your recipes get 50 ratings in total.'],
    ['kitchen-celebrity', 'Kitchen Celebrity', '📸', 250, 'Your recipes get 250 ratings in total.'],
  ]),
  ...ladder('Kindness', 'heartsReceived', [
    ['kind-words', 'Kind Words', '🌷', 5, 'Your comments collect 5 hearts.'],
    ['comment-darling', 'Comment Darling', '💝', 25, 'Your comments collect 25 hearts.'],
  ]),
  ...ladder('Collecting', 'saves', [
    ['saver', 'Recipe Saver', '🔖', 5, 'Save 5 recipes to your cookbook.'],
    ['recipe-hoarder', 'Recipe Hoarder', '📚', 25, 'Save 25 recipes to your cookbook.'],
  ]),
  ...ladder('Streaks', 'streak', [
    ['warm-oven', 'Warm Oven', '🔥', 3, 'Be active 3 days in a row.'],
    ['on-a-roll', 'On a Roll', '🌀', 7, 'Be active 7 days in a row.'],
    ['unstoppable-whisk', 'Unstoppable Whisk', '🏆', 30, 'Be active 30 days in a row.'],
  ]),
  { code: 'gym-bean', name: 'Gym Bean', desc: 'Rate 10 Fitness recipes.', icon: '💪', group: 'Specialist', stat: 'rate_fitness', goal: 10, tier: 2, xp: 40 },
  { code: 'sweet-tooth', name: 'Sweet Tooth', desc: 'Rate 10 Sweet recipes.', icon: '🍭', group: 'Specialist', stat: 'rate_sweet', goal: 10, tier: 2, xp: 40 },
  { code: 'lunch-bunch', name: 'Lunch Bunch', desc: 'Rate 10 lunch recipes.', icon: '🥪', group: 'Specialist', stat: 'rate_lunch', goal: 10, tier: 2, xp: 40 },
  { code: 'snack-attack', name: 'Snack Attack', desc: 'Rate 10 Appetizers.', icon: '🥟', group: 'Specialist', stat: 'rate_appetizers', goal: 10, tier: 2, xp: 40 },
  { code: 'hydration-hero', name: 'Hydration Hero', desc: 'Rate 10 Drinks.', icon: '🧋', group: 'Specialist', stat: 'rate_drinks', goal: 10, tier: 2, xp: 40 },
  { code: 'five-course-friend', name: 'Five-Course Friend', desc: 'Rate at least one recipe in every section.', icon: '🎡', group: 'Specialist', stat: 'sectionsRated', goal: 5, tier: 3, xp: 80 },
  { code: 'glow-up', name: 'Glow-Up', desc: 'Make your food buddy and write a bio.', icon: '🎀', group: 'Profile', stat: 'profile', goal: 1, tier: 1, xp: 15 },
  { code: 'early-bird', name: 'Early Bird', desc: 'One of the first 100 members of Gul\'s Kitchen.', icon: '🐣', group: 'Profile', stat: 'earlyBird', goal: 1, tier: 4, xp: 100 },
  { code: 'sunshine-rater', name: 'Sunshine Rater', desc: 'Give 25 five-star ratings.', icon: '🌞', group: 'Secret', stat: 'fiveStars', goal: 25, tier: 2, xp: 40, secret: true },
  { code: 'honest-critic', name: 'Honest Critic', desc: 'Give both a 5-star and a 1 or 2-star rating. Balance!', icon: '⚖️', group: 'Secret', stat: 'honest', goal: 1, tier: 2, xp: 30, secret: true },
  { code: 'midnight-snacker', name: 'Midnight Snacker', desc: 'Rate a recipe between midnight and 4am.', icon: '🌙', group: 'Secret', stat: 'nightOwl', goal: 1, tier: 3, xp: 50, secret: true },
  { code: 'crowd-pleaser', name: 'Crowd Pleaser', desc: 'Have a recipe averaging 4.5 stars or more from 10+ ratings.', icon: '🎉', group: 'Secret', stat: 'crowdPleaser', goal: 1, tier: 4, xp: 150, secret: true },
];

export const byCode = new Map(ACHIEVEMENTS.map((a) => [a.code, a]));
export const TIER_NAMES = ['', 'Bronze', 'Silver', 'Gold', 'Diamond', 'Rainbow'];

export const LEVELS: { xp: number; title: string; icon: string }[] = [
  { xp: 0, title: 'Little Egg', icon: '🥚' },
  { xp: 50, title: 'Toast Crumb', icon: '🍞' },
  { xp: 150, title: 'Dumpling', icon: '🥟' },
  { xp: 350, title: 'Mochi', icon: '🍡' },
  { xp: 700, title: 'Bao Boss', icon: '🥯' },
  { xp: 1200, title: 'Pancake Stack', icon: '🥞' },
  { xp: 2000, title: 'Golden Croissant', icon: '🥐' },
  { xp: 3500, title: 'Cake Royalty', icon: '🎂' },
  { xp: 6000, title: 'Legendary Gul', icon: '🌹' },
];

export function levelFor(xp: number) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++;
  const cur = LEVELS[i], next = LEVELS[i + 1];
  const pct = next ? Math.round(((xp - cur.xp) / (next.xp - cur.xp)) * 100) : 100;
  return { level: i + 1, ...cur, next, pct, xp };
}
