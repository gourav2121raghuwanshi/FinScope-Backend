# Finance Data Processing and Access Control Backend

A complete backend submission for the Zorvyn assignment, built as a zero-dependency Node.js service so it is immediately runnable in this directory.

## Why this design

This project is intentionally small but structured like a real service:

- Layered architecture with separate routing, services, repositories, domain rules, and persistence
- Role-based access control enforced at the backend level
- Input validation and consistent JSON error handling
- File-based persistence with seed data for easy review
- Built-in test coverage using Node's native test runner

The storage approach is a JSON-backed repository instead of a relational database. That keeps the project portable and runnable without external setup while still demonstrating clean backend design, data modeling, and business logic.

## Tech stack

- Node.js 22+
- Native `http` server
- ES modules
- JSON file persistence
- Native `node:test` test runner

## Project structure

```text
src/
  app.js
  server.js
  config.js
  domain/
  http/
  lib/
  persistence/
  repositories/
  services/
scripts/
  reset-data.js
tests/
  app.test.js
data/
  database.json (auto-created)
```

## Run locally

```bash
npm run seed
npm start
```

Server default:

```text
http://127.0.0.1:3000
```

Optional environment variables:

- `PORT`
- `HOST`
- `DATA_FILE_PATH`

## Test locally

```bash
npm test
```

## Demo authentication

Authentication is intentionally lightweight for the assignment.

Pass one of the following API keys using either:

- `x-api-key: <key>`
- `Authorization: Bearer <key>`

Seeded users:

- Admin: `admin-demo-key`
- Analyst: `analyst-demo-key`
- Viewer: `viewer-demo-key`

## Role behavior

- `viewer`: can read dashboard summary only
- `analyst`: can read records and dashboard summary
- `admin`: full access to users and financial records, plus dashboard summary

Inactive users are blocked even if they have a valid API key.

## API overview

### Health

- `GET /health`

### Authenticated profile

- `GET /api/me`

### Users

- `GET /api/users` admin only
- `POST /api/users` admin only
- `PATCH /api/users/:id` admin only

Example create user payload:

```json
{
  "name": "Priya Sharma",
  "email": "priya@example.com",
  "role": "viewer",
  "status": "active"
}
```

### Financial records

- `GET /api/records` analyst or admin
- `GET /api/records/:id` analyst or admin
- `POST /api/records` admin only
- `PATCH /api/records/:id` admin only
- `DELETE /api/records/:id` admin only

Supported filters:

- `type`
- `category`
- `from`
- `to`

Example create record payload:

```json
{
  "amount": 1200,
  "type": "expense",
  "category": "Travel",
  "date": "2026-04-03",
  "notes": "Client meeting"
}
```

### Dashboard summary

- `GET /api/dashboard/summary` viewer, analyst, or admin

Returns:

- total income
- total expenses
- net balance
- record count
- category-wise totals
- monthly trends
- recent activity

## Example requests

Fetch dashboard summary as viewer:

```bash
curl -H "x-api-key: viewer-demo-key" \
  http://127.0.0.1:3000/api/dashboard/summary
```

Create a financial record as admin:

```bash
curl -X POST http://127.0.0.1:3000/api/records \
  -H "Content-Type: application/json" \
  -H "x-api-key: admin-demo-key" \
  -d '{
    "amount": 1200,
    "type": "expense",
    "category": "Travel",
    "date": "2026-04-03",
    "notes": "Client meeting"
  }'
```

Create a user as admin:

```bash
curl -X POST http://127.0.0.1:3000/api/users \
  -H "Content-Type: application/json" \
  -H "x-api-key: admin-demo-key" \
  -d '{
    "name": "Riya Verma",
    "email": "riya@example.com",
    "role": "analyst"
  }'
```

## Assumptions and tradeoffs

- Authentication is mocked with API keys because the assignment allows simplified auth.
- Persistence uses a local JSON file instead of SQLite or a hosted database for zero-setup portability.
- User deletion was omitted in favor of status management because active or inactive state was explicitly requested.
- The admin user creation response includes the generated API key once so the created user can immediately authenticate.

## Assignment coverage

This implementation covers:

- user creation and management
- roles and status handling
- role-based access control
- financial record CRUD
- filtering support
- dashboard aggregation APIs
- validation and useful error responses
- persistence and seed data
- tests and documentation
