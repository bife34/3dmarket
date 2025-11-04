# Contributing to Adify

Thank you for your interest in contributing to Adify! This document provides guidelines and instructions for contributing.

## Code of Conduct

Please read and follow our Code of Conduct to keep our community approachable and respectable.

## Development Setup

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/adify.git`
3. Install dependencies: `pnpm install`
4. Start dev environment: `pnpm docker:dev`
5. Setup database: `pnpm db:push`
6. Start dev servers: `pnpm dev`

## Branch Naming

- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `test/` - Test additions or modifications

Example: `feature/tile-transfer-api`

## Commit Messages

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): description

[optional body]

[optional footer]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style/formatting
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

Examples:
```
feat(api): add tile transfer endpoint
fix(map): resolve zoom level calculation bug
docs(readme): update deployment instructions
```

## Pull Request Process

1. Update documentation for any changed functionality
2. Add tests for new features
3. Ensure all tests pass: `pnpm test`
4. Ensure code is formatted: `pnpm format`
5. Ensure linting passes: `pnpm lint`
6. Update the README.md if needed
7. Submit PR with clear description

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
Describe testing performed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added where needed
- [ ] Documentation updated
- [ ] Tests added/updated
- [ ] All tests pass
```

## Coding Standards

### TypeScript

- Use TypeScript for all code
- Define proper types, avoid `any`
- Use interfaces for object shapes
- Use enums for fixed sets of values

### Code Style

- Use Prettier for formatting (automatic)
- Follow ESLint rules
- Max line length: 100 characters
- Use meaningful variable names
- Add comments for complex logic

### File Structure

```typescript
// Imports (external first, then internal)
import { FastifyInstance } from 'fastify';
import { MyService } from '../services/my.service';

// Types/Interfaces
interface MyData {
  id: string;
  name: string;
}

// Constants
const DEFAULT_LIMIT = 20;

// Main code
export async function myFunction() {
  // Implementation
}
```

### Testing

- Write unit tests for utilities and services
- Write integration tests for API endpoints
- Use descriptive test names
- Aim for >80% code coverage

## Documentation

- Update README.md for user-facing changes
- Add JSDoc comments for public APIs
- Update API documentation for new endpoints
- Include examples where helpful

## Questions?

- Open a GitHub issue for discussion
- Email: dev@adify.pt
- Check existing issues and PRs first

## License

By contributing, you agree that your contributions will be licensed under the same license as the project.
