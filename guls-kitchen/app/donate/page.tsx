import Link from 'next/link';
import { HeroMascot } from '@/components/HeroMascot';

export const metadata = { title: 'Donate to us' };
export const dynamic = 'force-dynamic'; // read the donation links at request time

// Set these in your environment (see README → "Turning on donations"):
//   DONATE_URL          main link, e.g. a Ko-fi, Buy Me a Coffee, Patreon, PayPal.me or Stripe Payment Link page
//   DONATE_URL_SMALL / DONATE_URL_MEDIUM / DONATE_URL_BIG   optional fixed-amount links (e.g. Stripe Payment Links)
//   DONATE_AMOUNTS      optional labels for the three tiers, e.g. "$3,$10,$25"
export default function Donate() {
  const main = process.env.DONATE_URL || '';
  const [a1, a2, a3] = (process.env.DONATE_AMOUNTS || '$3,$10,$25').split(',').map((s) => s.trim());
  const tiers = [
    { em: '🍪', name: 'A cookie', price: a1, url: process.env.DONATE_URL_SMALL || main, color: 'butter', text: 'Keeps the oven warm for another day.' },
    { em: '🧋', name: 'A boba tea', price: a2, url: process.env.DONATE_URL_MEDIUM || main, color: 'pink', text: 'Helps pay for hosting and new features.' },
    { em: '🎂', name: 'A whole cake', price: a3, url: process.env.DONATE_URL_BIG || main, color: 'mint', text: 'You’re basically family now. Gul is crying happy tears.' },
  ];
  return (
    <div className="wrap">
      <section className="hero" style={{ paddingBottom: 10 }}>
        <div className="hero-grid">
          <div className="reveal">
            <span className="eyebrow"><span className="chip">💖</span> Support Gul's Kitchen</span>
            <h1 style={{ fontSize: 'clamp(40px, 6vw, 76px)' }}>Feed the <span className="pinkword">kitchen</span>.</h1>
            <p className="lede">Gul's Kitchen is free for everyone and has no ads. If it made your dinner better, a little donation keeps the servers running and the badges coming.</p>
            {main ? (
              <div className="cta row"><a href={main} target="_blank" rel="noopener noreferrer" className="btn btn-pink btn-lg">Donate to us 💖</a></div>
            ) : null}
          </div>
          <HeroMascot />
        </div>
      </section>
      {main ? (
        <div className="tiers">
          {tiers.map((t) => (
            <div key={t.name} className={`tier sticker bg-${t.color}`}>
              <span className="em" aria-hidden="true">{t.em}</span>
              <h2 style={{ fontSize: 26 }}>Buy us {t.name.toLowerCase()}</h2>
              <span className="price">{t.price}</span>
              <p className="muted">{t.text}</p>
              <a href={t.url} target="_blank" rel="noopener noreferrer" className="btn btn-orange">Give {t.price}</a>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty sticker bg-butter">
          <span className="em">🔧</span>
          <h3 style={{ fontSize: 24 }}>Donations aren’t switched on yet</h3>
          <p className="muted" style={{ maxWidth: '34rem' }}>The site owner can turn this page on by adding a donation link (Ko-fi, Buy Me a Coffee, Patreon, PayPal or Stripe) to the site settings. Thank you for wanting to help! 💕</p>
          <Link href="/" className="btn">Back to the kitchen</Link>
        </div>
      )}
      <p className="center tiny muted" style={{ marginTop: 24 }}>Payments are handled by the provider you’re sent to. Gul's Kitchen never sees your card details.</p>
    </div>
  );
}
