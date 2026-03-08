# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-03-09

### Added
- Initial release of MonolithBun.
- Implemented monolithic architecture using Bun, Elysia, and Nunjucks.
- SQLite database integration with native `bun:sqlite`.
- CRUD operations for managing cars (Create, Read, Delete).
- Static asset serving (Bootstrap).
- Comprehensive inline documentation in `index.ts` for educational purposes.

### Changed
- Refactored redirection logic to use standard `Response.redirect`.
- Configured server to listen on port 3001 to avoid conflicts.
- Updated documentation to be clean and professional (removed emojis).
