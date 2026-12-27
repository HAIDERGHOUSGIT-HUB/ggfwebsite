import Link from 'next/link';
import { FoodBuddy } from '@/components/FoodBuddy';
export default function NotFound() {
  return (
    <div className="wrap" style={{ paddingTop: 60 }}>
      <div className="empty sticker" style={{ maxWidth: 520, margin: '0 auto' }}>
        <FoodBuddy avatar={{ base: 'dumpling', color: 'pink', eyes: 'sleepy', mouth: 'open', acc: 'none', blush: true }} size={120} />
        <h1 style={{ fontSize: 40 }}>Oopsie, 404</h1>
        <p className="muted">This page wandered off to find snacks.</p>
        <Link href="/" className="btn btn-pink">Back to the kitchen</Link>
      </div>
    </div>
  );
}
