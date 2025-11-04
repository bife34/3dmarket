# Changelog

All notable changes to the Adify platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Initial platform architecture and monorepo setup
- Comprehensive Prisma database schema with all models
- API application with Fastify framework
- Authentication system (JWT, 2FA, magic links)
- Public website with Next.js 14
- Client dashboard application
- Admin CMS application
- Shared packages for types, utilities, and validators
- Docker development environment
- Complete API route structure
- Service layer architecture
- Environment configuration system
- Comprehensive README and documentation
- Contributing guidelines

### Infrastructure
- PostgreSQL database setup
- Redis for caching and queues
- MinIO for local S3-compatible storage
- Mailhog for email testing
- Docker Compose configurations (dev & prod)

### Security
- JWT-based authentication
- TOTP 2FA implementation
- Rate limiting
- CORS configuration
- Input validation with Zod
- Password hashing with bcryptjs
- RBAC system
- Audit logging

### Documentation
- Complete README with setup instructions
- API endpoint documentation
- Database schema documentation
- Architecture overview
- Development guidelines
- Deployment instructions

## [1.0.0] - TBD

First production release.

---

## Version History

### Version Numbering

- **Major** (X.0.0): Breaking changes
- **Minor** (0.X.0): New features, backward compatible
- **Patch** (0.0.X): Bug fixes, backward compatible

### Types of Changes

- `Added` - New features
- `Changed` - Changes to existing functionality
- `Deprecated` - Soon-to-be removed features
- `Removed` - Removed features
- `Fixed` - Bug fixes
- `Security` - Security improvements
