export const metadata = { title: 'Kitchen rules' };
const RULES = [
  ['💖', 'Be kind', 'Critique the dish, never the cook. Everyone was a beginner once.'],
  ['🚫', 'No spam', 'No ads, link dumps, copy-pasted messages, ALL CAPS shouting or flooding the comments. Our spam filter gives a warning first. Three strikes in a day starts a time-out: 1 hour, then 24 hours, 7 days and 30 days for repeat offenders.'],
  ['📝', 'Share real recipes', 'Post food you have made or love. If it comes from a blog or book, add the link so the original cook gets credit.'],
  ['⭐', 'Rate honestly', 'Rate what you have tried. You can’t rate your own recipes.'],
  ['🚩', 'Report, don’t fight', 'If something is mean or spammy, tap Report. Comments reported by three people are hidden until a moderator looks.'],
  ['🔒', 'Keep it safe', 'Don’t share anyone’s private info, including your own phone number or address.'],
];
export default function Rules() {
  return (
    <div className="wrap" style={{ maxWidth: 860 }}>
      <div className="page-head"><h1>Kitchen rules 📜</h1><p className="lede">Six little rules so the kitchen stays cosy for everyone.</p></div>
      <div className="stack" style={{ gap: 16 }}>
        {RULES.map(([e, t, d], i) => (
          <div key={t} className={`sticker bg-${['pink', 'peach', 'butter', 'mint', 'sky', 'lilac'][i]}`} style={{ padding: 20, display: 'grid', gridTemplateColumns: '56px 1fr', gap: 14, alignItems: 'start' }}>
            <span style={{ fontSize: 40 }} aria-hidden="true">{e}</span>
            <div><h2 style={{ fontSize: 24 }}>{t}</h2><p style={{ marginTop: 4 }}>{d}</p></div>
          </div>
        ))}
      </div>
    </div>
  );
}
