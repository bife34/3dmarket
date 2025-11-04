import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Adify - Pixel Advertising on the World Map',
  description: 'Claim your space on the Adify world map. Buy pixels, advertise globally.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="navbar">
          <a href="/">Adify</a>
          <div className="nav-links">
            <a href="/map">Map</a>
            <a href="/explore">Explore</a>
            <a href="/categories">Categories</a>
            <a href="/pricing">Pricing</a>
            <a href="/login">Login</a>
          </div>
        </nav>
        <main>{children}</main>
        <footer>
          <p>&copy; 2025 Adify.pt - All rights reserved</p>
          <div>
            <a href="/terms">Terms</a> | <a href="/privacy">Privacy</a> |{' '}
            <a href="/faq">FAQ</a>
          </div>
        </footer>
      </body>
    </html>
  );
}
