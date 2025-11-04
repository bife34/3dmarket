# Adify Platform

![Adify](https://adify.pt/logo.svg)

**Adify** is a pixel advertising platform with an interactive world map interface. Users can purchase tiles on a 2D world map, upload creative content, and reach millions of viewers globally.

---

## 📋 Table of Contents

- [Architecture](#architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Development](#development)
- [Deployment](#deployment)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Performance & Scalability](#performance--scalability)
- [Security](#security)
- [Contributing](#contributing)

---

## 🏗 Architecture

Adify is built as a **monorepo** using **Turborepo**, consisting of:

### Applications

- **`apps/public`** - Public website (Next.js) - `https://adify.pt`
- **`apps/client`** - Owner/advertiser dashboard (Next.js) - `https://app.adify.pt`
- **`apps/admin`** - Admin CMS (Next.js + React Admin) - `https://admin.adify.pt`
- **`apps/api`** - REST API (Fastify + Node.js) - `https://api.adify.pt`

### Packages

- **`packages/database`** - Prisma schema and database client
- **`packages/shared`** - Shared types, constants, utilities, validators

### Infrastructure

- **PostgreSQL** - Primary database
- **Redis** - Caching, rate limiting, job queues
- **S3/CDN** - Asset storage and delivery
- **Stripe** - Payment processing
- **BullMQ** - Background job processing

---

## ✨ Features

### For Advertisers

- **Interactive Map** - Browse and purchase tiles on a 2D world map
- **Circular Reveal** - Smooth viewport rendering with LOD system
- **Real-time Pricing** - Dynamic pricing based on zones, scale, and premiums
- **Content Management** - Upload images, set titles, links, categories
- **Analytics Dashboard** - Track views, clicks, CTR, heatmaps
- **Certificates** - Ownership certificates (PDF/JSON/QR)
- **Moderation Queue** - AI + human content review

### For Admins

- **Zone Management** - Create/edit advertising zones with custom pricing
- **Moderation Tools** - Review queue, approve/reject ads, manage appeals
- **Payment Management** - Orders, refunds, disputes, invoices
- **User Management** - KYC, bans, impersonation (audited)
- **Analytics** - Revenue, engagement, exports
- **Hub Scheduler** - Manage featured content rotation
- **RBAC** - Role-based access control

### Technical Highlights

- **Performance Budgets** - First interactive <1s, 55-60 FPS
- **LOD System** - 128/256/512/1024px tiles based on zoom
- **Chunk Loading** - Fetch only visible tiles within circular reveal
- **Spatial Indexing** - Fast tile lookup and collision detection
- **Age Gate** - 18+ content filtering
- **Webhooks** - Outbound event notifications
- **2FA** - TOTP-based two-factor authentication

---

## 🛠 Tech Stack

### Frontend

- **Next.js 14** (App Router)
- **React 18**
- **TypeScript**
- **PixiJS** - Map rendering engine
- **Zustand** - State management
- **TailwindCSS** - Styling
- **Recharts** - Analytics visualizations

### Backend

- **Fastify** - High-performance API framework
- **Prisma** - ORM
- **PostgreSQL 16** - Database
- **Redis** - Caching & queues
- **BullMQ** - Background jobs
- **Sharp** - Image processing
- **PDFKit** - Certificate generation
- **Stripe** - Payments

### Infrastructure

- **Docker** - Containerization
- **Nginx** - Reverse proxy (production)
- **MinIO** - S3-compatible storage (dev)
- **AWS S3/CloudFront** - CDN (production)

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 18
- **pnpm** >= 8
- **Docker** & **Docker Compose**

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/your-org/adify.git
cd adify
```

2. **Install dependencies**

```bash
pnpm install
```

3. **Start infrastructure services**

```bash
pnpm docker:dev
```

This starts PostgreSQL, Redis, MinIO, and Mailhog.

4. **Setup environment**

```bash
cp .env.example .env
# Edit .env with your configuration
```

5. **Generate Prisma client**

```bash
pnpm db:generate
```

6. **Push database schema**

```bash
pnpm db:push
```

7. **Start development servers**

```bash
pnpm dev
```

This starts all applications:
- Public site: `http://localhost:3000`
- Client app: `http://localhost:3001`
- Admin CMS: `http://localhost:3002`
- API: `http://localhost:3001`

---

## 📁 Project Structure

```
adify/
├── apps/
│   ├── api/              # REST API (Fastify)
│   │   ├── src/
│   │   │   ├── routes/   # API routes
│   │   │   ├── services/ # Business logic
│   │   │   ├── middleware/
│   │   │   └── index.ts
│   │   └── package.json
│   ├── public/           # Public website (Next.js)
│   │   ├── app/          # App router pages
│   │   │   ├── map/
│   │   │   ├── categories/
│   │   │   └── page.tsx
│   │   └── package.json
│   ├── client/           # Owner dashboard (Next.js)
│   │   ├── app/
│   │   │   ├── dashboard/
│   │   │   ├── tiles/
│   │   │   └── buy/
│   │   └── package.json
│   └── admin/            # Admin CMS (Next.js)
│       ├── app/
│       │   ├── moderation/
│       │   ├── zones/
│       │   └── analytics/
│       └── package.json
├── packages/
│   ├── database/         # Prisma schema
│   │   ├── prisma/
│   │   │   └── schema.prisma
│   │   └── src/index.ts
│   └── shared/           # Shared code
│       ├── src/
│       │   ├── types.ts
│       │   ├── constants.ts
│       │   ├── utils.ts
│       │   └── validators.ts
│       └── package.json
├── docker/
│   ├── docker-compose.dev.yml
│   ├── docker-compose.prod.yml
│   └── Dockerfile.api
├── .env.example
├── turbo.json
├── package.json
└── README.md
```

---

## 💻 Development

### Available Scripts

```bash
# Development
pnpm dev              # Start all apps in dev mode
pnpm build            # Build all apps
pnpm lint             # Lint all apps
pnpm format           # Format code with Prettier

# Database
pnpm db:generate      # Generate Prisma client
pnpm db:push          # Push schema to database
pnpm db:studio        # Open Prisma Studio

# Docker
pnpm docker:dev       # Start dev infrastructure
pnpm docker:prod      # Start production stack
```

### Database Migrations

```bash
cd packages/database
npx prisma migrate dev --name your_migration_name
```

### Adding a New Route

1. Create route file in `apps/api/src/routes/`
2. Create service in `apps/api/src/services/`
3. Register route in `apps/api/src/routes/index.ts`

### Adding a New Page

1. Create page in relevant app's `app/` directory
2. Add route to navigation
3. Implement UI and data fetching

---

## 🚢 Deployment

### Environment Variables

Create `.env.production` with production values:

```bash
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@host:5432/adify
REDIS_URL=redis://host:6379
JWT_SECRET=strong-production-secret
STRIPE_SECRET_KEY=sk_live_...
# ... etc
```

### Docker Deployment

```bash
# Build production images
docker-compose -f docker/docker-compose.prod.yml build

# Start production stack
docker-compose -f docker/docker-compose.prod.yml up -d

# Run migrations
docker exec adify-api-prod npx prisma migrate deploy
```

### Cloud Deployment

Recommended setup:

- **Compute**: AWS ECS/Fargate, GCP Cloud Run, or Kubernetes
- **Database**: AWS RDS PostgreSQL or managed equivalent
- **Cache**: AWS ElastiCache Redis or managed equivalent
- **Storage**: AWS S3 + CloudFront CDN
- **Monitoring**: DataDog, New Relic, or Grafana

---

## 📚 API Documentation

### Base URL

- Development: `http://localhost:3001/v1`
- Production: `https://api.adify.pt/v1`

### Authentication

Include JWT token in Authorization header:

```
Authorization: Bearer <token>
```

### Key Endpoints

#### Auth

```
POST   /auth/register           - Register new user
POST   /auth/login              - Login
POST   /auth/magic-link         - Send magic link
POST   /auth/refresh            - Refresh token
POST   /auth/2fa/enable         - Enable 2FA
```

#### Tiles

```
GET    /tiles                   - Get tile manifest (for map)
GET    /tiles/:id               - Get single tile
POST   /tiles                   - Create tile reservation
POST   /tiles/:id/commit        - Commit tile (after payment)
PUT    /tiles/:id/content       - Update tile content
GET    /tiles/:id/revisions     - Get revision history
GET    /tiles/:id/analytics     - Get tile analytics
```

#### Zones

```
GET    /zones                   - Get all zones
GET    /zones/:id               - Get zone by ID
POST   /zones                   - Create zone (admin)
PUT    /zones/:id               - Update zone (admin)
```

#### Orders

```
POST   /orders                  - Create order
GET    /orders/:id              - Get order
POST   /orders/:id/refund       - Refund order (admin)
```

#### Pricing

```
POST   /pricing/quote           - Get pricing quote
GET    /pricing/tables          - Get pricing tables
```

#### Certificates

```
GET    /certificates/:id        - Get certificate
GET    /certificates/verify/:certificateId  - Verify certificate (public)
GET    /certificates/:id/download           - Download PDF
```

#### Search

```
GET    /search?q=...            - Search tiles, owners, zones
```

#### Analytics

```
GET    /analytics/owner         - Get owner analytics
POST   /analytics/track         - Track event
```

#### Reports

```
POST   /reports                 - Create report
GET    /reports/my              - Get my reports
```

#### Moderation (Admin)

```
GET    /moderation/queue        - Get moderation queue
POST   /moderation/:id/decision - Make moderation decision
```

---

## 🗄 Database Schema

See `packages/database/prisma/schema.prisma` for full schema.

### Key Models

- **User** - Users, owners, admins
- **Tile** - Purchased map tiles
- **AdRevision** - Content versions with moderation
- **Zone** - Geographic zones with pricing multipliers
- **Order** - Purchases and payments
- **Certificate** - Ownership certificates
- **AnalyticsEvent** - Tracking events
- **AnalyticsRollup** - Aggregated metrics
- **Report** - User-submitted reports
- **AuditLog** - Admin action audits

---

## ⚡ Performance & Scalability

### Performance Budgets

- **First Interactive**: ≤1.0s (median mobile)
- **Pan/Zoom**: ≥55-60 FPS (900-1200 sprites)
- **API P99**: ≤150ms (edge cached)
- **LOD Upgrade**: ≤150ms after idle

### Optimization Strategies

- **Chunk Loading**: Fetch only visible tiles
- **LOD System**: Serve appropriate image sizes
- **Circular Reveal**: Alpha falloff at edges
- **Redis Caching**: Tile manifests, zone data
- **CDN**: Static assets and images
- **Database Indexing**: Spatial queries optimized

### Scalability

- **Horizontal Scaling**: Stateless API servers
- **Database**: Read replicas for analytics
- **Queue Workers**: Parallel job processing
- **CDN**: Global asset distribution

---

## 🔒 Security

### Implemented

- **JWT Authentication** with refresh tokens
- **2FA** via TOTP (speakeasy)
- **Rate Limiting** per IP and user
- **CORS** configured per environment
- **Helmet.js** security headers
- **CSRF Protection**
- **Input Validation** via Zod
- **Password Hashing** via bcryptjs
- **RBAC** role-based access control
- **Audit Logging** for admin actions
- **Age Gate** for 18+ content

### Best Practices

- Never commit secrets to Git
- Use environment variables for config
- Rotate JWT secrets regularly
- Use HTTPS in production
- Implement WAF/DDoS protection
- Regular security audits

---

## 🎯 Domains & Environments

### Production

- **Public**: `https://adify.pt`
- **Client**: `https://app.adify.pt`
- **Admin**: `https://admin.adify.pt`
- **API**: `https://api.adify.pt`
- **CDN**: `https://cdn.adify.pt`
- **Status**: `https://status.adify.pt`

### Development

- **Public**: `http://localhost:3000`
- **Client**: `http://localhost:3001`
- **Admin**: `http://localhost:3002`
- **API**: `http://localhost:3001`

---

## 🧪 Testing

```bash
# Run tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run e2e tests
pnpm test:e2e
```

---

## 📝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Coding Standards

- TypeScript for all code
- ESLint + Prettier for formatting
- Conventional Commits
- Write tests for new features
- Update documentation

---

## 📄 License

This project is proprietary and confidential.

---

## 🤝 Support

- **Documentation**: [https://docs.adify.pt](https://docs.adify.pt)
- **Email**: support@adify.pt
- **Status Page**: [https://status.adify.pt](https://status.adify.pt)

---

## 🗺 Roadmap

### Phase 1 (Current)

- ✅ Core platform infrastructure
- ✅ Map rendering engine
- ✅ Payment integration
- ✅ Moderation system
- ✅ Analytics dashboard

### Phase 2 (Q2 2025)

- [ ] Tile transfer functionality
- [ ] Advanced analytics (heatmaps, funnels)
- [ ] Mobile apps (iOS/Android)
- [ ] API v2 with GraphQL
- [ ] Real-time notifications

### Phase 3 (Q3 2025)

- [ ] Marketplace for tile resale
- [ ] Programmatic advertising API
- [ ] A/B testing for ads
- [ ] Advanced fraud detection
- [ ] Multi-language support

---

## 👥 Team

- **Engineering**: [Your Team]
- **Design**: [Your Team]
- **Product**: [Your Team]

---

**Built with ❤️ by the Adify Team**
