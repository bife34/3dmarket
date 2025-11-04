import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="container">
      <section className="hero">
        <h1>Welcome to Adify</h1>
        <p>Claim your space on the world map. Advertise to millions.</p>
        <div className="cta-buttons">
          <Link href="/map">
            <button className="btn-primary">Explore Map</button>
          </Link>
          <Link href="/pricing">
            <button className="btn-secondary">View Pricing</button>
          </Link>
        </div>
      </section>

      <section className="features">
        <h2>How It Works</h2>
        <div className="feature-grid">
          <div className="feature">
            <h3>1. Choose Your Space</h3>
            <p>Navigate the world map and select your advertising tiles</p>
          </div>
          <div className="feature">
            <h3>2. Purchase & Upload</h3>
            <p>Complete secure payment and upload your creative content</p>
          </div>
          <div className="feature">
            <h3>3. Go Live</h3>
            <p>After moderation, your ad goes live to millions of viewers</p>
          </div>
          <div className="feature">
            <h3>4. Track Performance</h3>
            <p>Monitor views, clicks, and engagement with detailed analytics</p>
          </div>
        </div>
      </section>

      <section className="hub-preview">
        <h2>Featured Zones</h2>
        <p>Explore popular advertising zones and categories</p>
        <Link href="/hub">View Central Hub</Link>
      </section>
    </div>
  );
}
