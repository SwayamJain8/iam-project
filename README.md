# IAM Project Demo

A full end-to-end IAM demo using Keycloak, Node.js, React, and Docker.

## Architecture

- **Identity Provider**: Keycloak (Docker)
- **Database**: PostgreSQL (Docker)
- **Frontend**:
  - Admin UI (Port 3001)
  - Client App 1 (Port 3002)
  - Client App 2 (Port 3003)
- **Backend**:
  - API User (Port 4001)
  - API Report (Port 4002)

## Prerequisites

- Docker & Docker Compose
- Node.js (v18+)

## Getting Started

1. **Setup Environment**
   ```bash
   cp .env.example .env
   ```

2. **Start Services**
   ```bash
   docker-compose up --build
   ```
   Wait for Keycloak to start (it may take a minute to import the realm).

3. **Access Applications**
   - **Keycloak Admin**: [http://localhost:8080](http://localhost:8080) (admin/admin)
   - **Admin UI**: [http://localhost:3001](http://localhost:3001)
   - **Client App 1**: [http://localhost:3002](http://localhost:3002)
   - **Client App 2**: [http://localhost:3003](http://localhost:3003)

## Test Users

| Username | Password | Role |
|----------|----------|------|
| alice    | Passw0rd!| admin |
| bob      | Passw0rd!| manager |
| carol    | Passw0rd!| user |

## Scripts

- **Provision User**:
  ```bash
  npm run provision -- --username=dave --email=dave@example.com --roles=user
  ```

- **Deprovision User**:
  ```bash
  npm run deprovision -- --username=dave --delete
  ```

## Testing

Run E2E tests with Playwright:
```bash
npm run test:e2e
```
