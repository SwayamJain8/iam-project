# IAM Project - Custom OIDC & Microservices Demo

This project is a comprehensive demonstration of an Identity and Access Management (IAM) system, featuring a **custom OIDC (OpenID Connect) server** that replaces standard Keycloak, integrated with a microservices architecture. It showcases a modern full-stack implementation using React, Node.js, and Docker.

## 🏗️ Architecture Overview

The project is structured as a monorepo containing:
- **Identity Provider**: A custom-built OIDC server (`my-keycloak-server`) handling authentication.
- **Frontend Applications**: Three React applications (Admin UI, Client App 1, Client App 2).
- **Backend Services**: Two Node.js/Express microservices (`api-user`, `api-report`).
- **Infrastructure**: Docker Compose for orchestration and PostgreSQL for data persistence.

### High-Level Flow
1.  **Auth**: Users authenticate via `my-keycloak-server`.
2.  **Tokens**: The server issues JWTs (ID Token, Access Token).
3.  **Access**: Frontend apps use these tokens to access protected resources on Backend APIs.
4.  **Verification**: APIs verify tokens using JWKS (JSON Web Key Set) exposed by the Auth Server.

---

## 🛠️ Technology Stack

### Frontend (`apps/`)
-   **Framework**: React (v18) with Vite
-   **Styling**: Tailwind CSS
-   **Auth Client**: `react-oidc-context`, `oidc-client-ts`
-   **Routing**: React Router DOM

### Backend Services (`services/`)
-   **Runtime**: Node.js
-   **Framework**: Express.js
-   **Language**: TypeScript
-   **Auth Middleware**: `jwks-rsa`, `jsonwebtoken` (for validating OIDC tokens)

### Identity Provider (`my-keycloak-server/`)
-   **Core**: Node.js & Express
-   **Templating**: EJS (for login views)
-   **Crypto**: `node-jose` (for JWKS generation/signing)
-   **Protocol**: OpenID Connect (OIDC) implementation

### Infrastructure & Tools
-   **Containerization**: Docker & Docker Compose
-   **Database**: PostgreSQL
-   **Testing**: Playwright (E2E)
-   **Package Manager**: npm / Yarn (Workspaces enabled)

---

## 📂 Project Structure

```text
iam-project-3/
├── apps/
│   ├── admin-ui/           # Admin dashboard for user management
│   ├── client-app-1/       # Demo Client Application 1
│   └── client-app-2/       # Demo Client Application 2
├── services/
│   ├── api-user/           # User management API
│   └── api-report/         # Reporting API
├── my-keycloak-server/     # Custom OIDC Server (Auth Provider)
├── infra/                  # Infrastructure configs (Terraform/Docker)
├── playwright/             # End-to-End tests
├── scripts/                # Utility scripts (provisioning, etc.)
├── docker-compose.yml      # Orchestration for all services
└── package.json            # Root configuration & workspaces
```

---

## 🚀 Getting Started

### Prerequisites
-   **Node.js** (v18+)
-   **Docker** & **Docker Compose**

### Installation
1.  **Clone the repository**
2.  **Install dependencies** (from root):
    ```bash
    npm install
    ```
3.  **Setup Environment**:
    ```bash
    cp .env.example .env
    ```

### Running the Project
Start all services using Docker Compose:
```bash
docker-compose up --build
```

### Access Points
| Service | URL | Description |
| :--- | :--- | :--- |
| **Auth Server** | `http://localhost:8080` | Custom OIDC Provider |
| **Admin UI** | `http://localhost:3001` | User Management Dashboard |
| **Client App 1** | `http://localhost:3002` | Demo App 1 |
| **Client App 2** | `http://localhost:3003` | Demo App 2 |
| **User API** | `http://localhost:4001` | Backend for User Data |
| **Report API** | `http://localhost:4002` | Backend for Reports |

---

## 🧪 Testing

The project includes End-to-End (E2E) tests using **Playwright**.

Run tests:
```bash
npm run test:e2e
```

---

## 📜 Scripts

Utility scripts are located in `scripts/` and can be run via `npm`:

-   **Provision User**:
    ```bash
    npm run provision -- --username=alice --email=alice@example.com --roles=admin
    ```
-   **Deprovision User**:
    ```bash
    npm run deprovision -- --username=alice --delete
    ```
