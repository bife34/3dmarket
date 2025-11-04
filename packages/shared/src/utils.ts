import { Bounds, Point, Viewport } from './types';
import { MAP_CONFIG } from './constants';

// ============================================================================
// SPATIAL UTILITIES
// ============================================================================

export function boundsContainsPoint(bounds: Bounds, point: Point): boolean {
  return (
    point.x >= bounds.minX &&
    point.x <= bounds.maxX &&
    point.y >= bounds.minY &&
    point.y <= bounds.maxY
  );
}

export function boundsIntersect(a: Bounds, b: Bounds): boolean {
  return !(a.maxX < b.minX || a.minX > b.maxX || a.maxY < b.minY || a.minY > b.maxY);
}

export function getBoundsArea(bounds: Bounds): number {
  return (bounds.maxX - bounds.minX) * (bounds.maxY - bounds.minY);
}

export function getBoundsCenter(bounds: Bounds): Point {
  return {
    x: (bounds.minX + bounds.maxX) / 2,
    y: (bounds.minY + bounds.maxY) / 2,
  };
}

export function distance(a: Point, b: Point): number {
  return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
}

export function viewportToBounds(viewport: Viewport): Bounds {
  const halfWidth = (viewport.width / 2) / viewport.zoom;
  const halfHeight = (viewport.height / 2) / viewport.zoom;

  return {
    minX: viewport.centerX - halfWidth,
    maxX: viewport.centerX + halfWidth,
    minY: viewport.centerY - halfHeight,
    maxY: viewport.centerY + halfHeight,
  };
}

export function getCircularRevealBounds(center: Point, radius: number): Bounds {
  return {
    minX: center.x - radius,
    maxX: center.x + radius,
    minY: center.y - radius,
    maxY: center.y + radius,
  };
}

export function isInCircularReveal(point: Point, center: Point, radius: number): boolean {
  return distance(point, center) <= radius;
}

// ============================================================================
// LOD SELECTION
// ============================================================================

export function selectLOD(zoom: number): 128 | 256 | 512 | 1024 {
  if (zoom < 0.5) return 128;
  if (zoom < 1.0) return 256;
  if (zoom < 2.0) return 512;
  return 1024;
}

// ============================================================================
// COORDINATE UTILITIES
// ============================================================================

export function gridSnap(value: number, gridSize: number = 1): number {
  return Math.round(value / gridSize) * gridSize;
}

export function formatCoordinates(point: Point): string {
  return `${point.x.toFixed(2)}, ${point.y.toFixed(2)}`;
}

export function parseCoordinates(str: string): Point | null {
  const parts = str.split(',').map((s) => parseFloat(s.trim()));
  if (parts.length === 2 && parts.every((n) => !isNaN(n))) {
    return { x: parts[0], y: parts[1] };
  }
  return null;
}

// ============================================================================
// PRICING UTILITIES
// ============================================================================

export function calculateArea(bounds: Bounds): number {
  const width = bounds.maxX - bounds.minX;
  const height = bounds.maxY - bounds.minY;
  return width * height;
}

export function getScaleTier(area: number): string {
  if (area <= 1) return 'TINY';
  if (area <= 9) return 'SMALL';
  if (area <= 49) return 'MEDIUM';
  if (area <= 225) return 'LARGE';
  return 'MEGA';
}

// ============================================================================
// STRING UTILITIES
// ============================================================================

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

export function generateHandle(email: string): string {
  const localPart = email.split('@')[0];
  return slugify(localPart) + '-' + Math.random().toString(36).substring(2, 8);
}

// ============================================================================
// URL UTILITIES
// ============================================================================

export function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    // Remove potentially dangerous protocols
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return '';
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

export function addUtmParams(url: string, params: Record<string, string>): string {
  try {
    const parsed = new URL(url);
    Object.entries(params).forEach(([key, value]) => {
      parsed.searchParams.set(key, value);
    });
    return parsed.toString();
  } catch {
    return url;
  }
}

// ============================================================================
// TIME UTILITIES
// ============================================================================

export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function addHours(date: Date, hours: number): Date {
  const result = new Date(date);
  result.setHours(result.getHours() + hours);
  return result;
}

// ============================================================================
// HASH & CRYPTO UTILITIES
// ============================================================================

export function generateId(prefix: string = ''): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 15);
  return prefix ? `${prefix}_${timestamp}${random}` : `${timestamp}${random}`;
}

export function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
}

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

export function isValidEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

export function isValidHandle(handle: string): boolean {
  const re = /^[a-z0-9][a-z0-9-_]{2,29}$/;
  return re.test(handle);
}

// ============================================================================
// NUMBER FORMATTING
// ============================================================================

export function formatCurrency(amount: number, currency: string = 'EUR'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

export function formatPercentage(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}

// ============================================================================
// ARRAY UTILITIES
// ============================================================================

export function chunk<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

export function unique<T>(array: T[]): T[] {
  return Array.from(new Set(array));
}

// ============================================================================
// DEEP LINK GENERATION
// ============================================================================

export function generateDeepLink(point: Point, zoom?: number, category?: string): string {
  let url = `https://adify.pt/map?x=${point.x}&y=${point.y}`;
  if (zoom !== undefined) url += `&z=${zoom}`;
  if (category) url += `&cat=${category}`;
  return url;
}
