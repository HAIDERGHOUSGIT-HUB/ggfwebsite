import type { Metadata, Viewport } from 'next';
import { Fredoka, Nunito } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CelebrateProvider, SparkleTrail } from '@/components/Celebrate';

const display = Fredoka({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-display', display: 'swap' });
const body = Nunito({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-body', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || 'http://localhost:3000'),
  title: { default: "Gul's Kitchen · cook, share, rate", template: "%s · Gul's Kitchen" },
  description: 'A cute community kitchen: share recipes, rate what you cook, and collect badges.',
  openGraph: { images: ['/brand/gul-kitchen-logo.png'] },
};
export const viewport: Viewport = { themeColor: '#FFF8EF' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <CelebrateProvider>
          <SparkleTrail />
          <Header />
          <main>{children}</main>
          <Footer />
        </CelebrateProvider>
      </body>
    </html>
  );
}
