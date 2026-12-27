export type SectionKey = 'fitness' | 'sweet' | 'lunch' | 'appetizers' | 'drinks';
export const SECTIONS: { key: SectionKey; name: string; short: string; emoji: string; color: string; blurb: string; buddy: string }[] = [
  { key: 'fitness', name: 'Fitness', short: 'Fitness', emoji: '💪', color: 'mint', blurb: 'High-protein, feel-good fuel.', buddy: '🥦' },
  { key: 'sweet', name: 'Sweet', short: 'Sweet', emoji: '🍰', color: 'pink', blurb: 'Cakes, cookies and pure joy.', buddy: '🧁' },
  { key: 'lunch', name: 'Your Average Lunch', short: 'Lunch', emoji: '🥪', color: 'butter', blurb: 'Sandwiches, bowls and everyday wins.', buddy: '🍙' },
  { key: 'appetizers', name: 'Appetizers', short: 'Appetizers', emoji: '🥟', color: 'peach', blurb: 'Dips, bites and party starters.', buddy: '🥟' },
  { key: 'drinks', name: 'Drinks', short: 'Drinks', emoji: '🧋', color: 'sky', blurb: 'Smoothies, lemonades and cosy mugs.', buddy: '🧋' },
];
export const sectionByKey = (k: string) => SECTIONS.find((s) => s.key === k);
export const COLORS = ['pink', 'mint', 'butter', 'peach', 'sky', 'lilac'] as const;
