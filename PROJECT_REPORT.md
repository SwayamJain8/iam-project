# Project Report: Custom IAM & OIDC Authentication System

<br>
<br>
<br>
<br>
<br>

<div align="center">

# Custom Identity & Access Management (IAM) System
## A Microservices Approach to OIDC Authentication

<br>
<br>

**Submitted by:**

**Swayam Jain**
*(Backend Architecture & OIDC Implementation)*

**Khushi Ansuriya**
*(Frontend Development & API Integration)*

<br>
<br>
<br>

**Abstract**

This project presents the design and implementation of a custom Identity and Access Management (IAM) system built on a microservices architecture. The core of the system is a custom OpenID Connect (OIDC) server that replaces traditional, heavyweight identity providers like Keycloak. The project demonstrates a full end-to-end authentication flow, including Single Sign-On (SSO), centralized user management, and secure API access using JSON Web Tokens (JWT). The system is containerized using Docker, ensuring portability and scalability. This report details the architectural decisions, the technical challenges in implementing the OIDC protocol, and the integration of modern frontend frameworks with secure backend services.

</div>

<br>
<br>
<br>
<br>
<br>

---

# Report Body

## 1. Introduction

In the modern landscape of distributed web applications, security and identity management are paramount. Centralized authentication systems allow organizations to manage user identities in one place while granting access to multiple applications. This project implements such a system using the OpenID Connect (OIDC) protocol, a widely adopted standard built on top of OAuth 2.0.

### 1.1 Purpose
The primary purpose of this project is to demonstrate a working knowledge of **secure, high-speed digital system design** by building a lightweight, custom IAM solution. Unlike generic "Hello World" apps, this project tackles the complexities of cryptographic token signing, secure session management, and distributed microservices communication.

### 1.2 Relevance to SIEM (Security Information and Event Management)
Identity is the new perimeter. This IAM project is directly relevant to SIEM systems because it serves as the **primary source of identity telemetry**.
*   **Audit Trails**: Every login, failed authentication attempt, and token issuance is an event that a SIEM system would ingest to detect anomalies (e.g., brute force attacks).
*   **Access Control**: The system enforces policies that prevent unauthorized access, a key metric for security monitoring.
*   **User Behavior Analytics (UBA)**: By centralizing auth, the system provides the data needed to baseline user behavior and detect insider threats.

## 2. Problem Statement

### 2.1 Issues to be Addressed
Organizations often face a dilemma: use expensive, black-box SaaS solutions (like Auth0) or deploy massive, resource-heavy enterprise software (like Keycloak) that is difficult to customize.
*   **Use Case 1: Lightweight Microservices Auth**: A startup needs a simple, centralized auth server for 5-10 microservices without the memory overhead of Java-based enterprise tools.
*   **Use Case 2: Custom Authentication Flows**: A company requires a specific login flow or UI that is hard to implement in rigid off-the-shelf products.
*   **Use Case 3: Educational Mastery**: To truly understand security, one must build it. Implementing OIDC from scratch reveals the nuances of security headers, CORS, and token validation.

## 3. Deliverables

The project delivers a fully functional IAM ecosystem comprising:

1.  **Custom OIDC Provider (`my-keycloak-server`)**: A Node.js server implementing the OIDC discovery endpoint, authorization endpoint, and token endpoint.
2.  **Admin Dashboard (`admin-ui`)**: A React-based UI for provisioning and deprovisioning users.
3.  **Client Applications**: Two independent React apps demonstrating Single Sign-On (SSO).
4.  **Backend APIs**: Protected microservices (`api-user`, `api-report`) that validate JWTs.
5.  **Infrastructure**: A `docker-compose` setup for one-click deployment.

### System Architecture
```mermaid
graph TD
    User[User/Browser] -->|1. Login| Auth[Custom OIDC Server]
    User -->|2. Access App| Client1[Client App 1]
    User -->|3. Manage Users| Admin[Admin UI]
    
    Client1 -->|4. API Call + Token| API[Backend APIs]
    Admin -->|5. Provision User| API
    
    API -->|6. Verify Token| Auth
    API -->|7. Read/Write| DB[(PostgreSQL)]
```

## 4. Challenges Faced & Solutions

### Challenge 1: Implementing OIDC Protocol Compliance
*   **Issue**: The OIDC spec is strict. The "discovery endpoint" (`/.well-known/openid-configuration`) must return exact paths, and tokens must be signed with specific cryptographic keys (RS256).
*   **Solution**: We used the `node-jose` library to generate and manage RSA key pairs for signing JWTs. We meticulously mapped the OIDC endpoints to ensure compatibility with standard client libraries like `oidc-client-ts`.

### Challenge 2: Cross-Origin Resource Sharing (CORS)
*   **Issue**: With frontend apps on ports 3001-3003 and the auth server on 8080, browsers blocked requests due to CORS policies.
*   **Solution**: We implemented a robust CORS middleware configuration in the backend, explicitly allowing the origins of our client applications and supporting credentials (cookies/headers).

### Challenge 3: Docker Networking vs. Localhost
*   **Issue**: Services running inside Docker containers needed to communicate with each other (server-to-server) and be accessible from the host browser.
*   **Solution**: We utilized Docker Compose's internal DNS for service-to-service communication (e.g., `api-user` calls `postgres`) while exposing ports to `localhost` for browser interaction.

## 5. Market Alternatives & Comparison

### 5.1 Alternatives
*   **Keycloak**: The industry standard open-source IAM. Powerful but extremely heavy (requires JVM, high memory usage).
*   **Auth0 / Okta**: SaaS solutions. Easy to start but expensive at scale and data leaves your infrastructure.
*   **Firebase Auth**: Good for mobile, but less flexible for complex B2B microservices.

### 5.2 Why Our Project is Better (For this Context)
*   **Performance**: Our Node.js OIDC server starts in milliseconds and consumes <100MB RAM, compared to Keycloak's slow startup and GBs of RAM usage.
*   **Customizability**: We have full control over the code. Changing the login logic or token structure is a simple code edit, not a complex plugin development process.
*   **Cost**: It is self-hosted and free, avoiding the per-user pricing models of SaaS providers.

### 5.3 Advantages
*   **Lightweight**: Ideal for edge computing or small container clusters.
*   **Modern Stack**: Written in TypeScript/Node.js, making it accessible to full-stack JS developers.
*   **Educational Value**: Provides deep insight into how authentication actually works.

### 5.4 Limitations
*   **Feature Set**: Lacks advanced features of Keycloak like LDAP federation, social login (Google/Facebook), and complex OTP/MFA flows (currently).
*   **Security Certification**: Unlike Auth0, this custom implementation has not been audited by third-party security firms.

## 6. Individual Work

This project was a collaborative effort with clear division of responsibility to maximize efficiency and specialization.

### **Swayam Jain (Backend & Architecture)**
*   **Role**: Backend Lead & System Architect.
*   **Key Contributions**:
    *   **OIDC Server Implementation**: Built the core `my-keycloak-server` from scratch. Implemented the logic for `authorize`, `token`, and `userinfo` endpoints.
    *   **Cryptography**: Handled the `node-jose` integration to sign JWTs and expose the JSON Web Key Set (JWKS) for validation.
    *   **Microservices**: Developed the `api-user` and `api-report` services using Express.js.
    *   **Infrastructure**: Wrote the `docker-compose.yml` and configured the PostgreSQL database schema.
    *   **Security Logic**: Implemented the token verification middleware that protects the APIs.

### **Khushi Ansuriya (Frontend & Integration)**
*   **Role**: Frontend Lead & API Integrator.
*   **Key Contributions**:
    *   **UI Development**: Designed and built the **Admin UI** and **Client Apps** using React and Tailwind CSS.
    *   **OIDC Integration**: Integrated the `react-oidc-context` library to handle the complex redirect flows, token storage, and session management on the client side.
    *   **API Connection**: "Wired up" the frontend to the backend. She wrote the service layers in React that consume Swayam's APIs.
    *   **User Experience**: Ensured smooth transitions between the login page and the applications, handling loading states and error messages.
    *   **Testing**: Performed manual testing of the user flows to ensure the "Happy Path" worked seamlessly.

---

## 7. References

1.  **OpenID Connect Core 1.0 Specification**: [https://openid.net/specs/openid-connect-core-1_0.html](https://openid.net/specs/openid-connect-core-1_0.html)
2.  **JSON Web Token (JWT) RFC 7519**: [https://datatracker.ietf.org/doc/html/rfc7519](https://datatracker.ietf.org/doc/html/rfc7519)
3.  **React OIDC Context Documentation**: [https://github.com/authts/react-oidc-context](https://github.com/authts/react-oidc-context)
4.  **Docker Documentation**: [https://docs.docker.com/](https://docs.docker.com/)
5.  **NIST Digital Identity Guidelines**: [https://pages.nist.gov/800-63-3/](https://pages.nist.gov/800-63-3/)

---

## 8. Appendices

### A. Project Structure
```text
iam-project-3/
├── apps/ (Frontend: Admin UI, Client Apps)
├── services/ (Backend: User API, Report API)
├── my-keycloak-server/ (Custom OIDC Provider)
└── docker-compose.yml
```

### B. Sample JWT Payload
```json
{
  "iss": "http://localhost:8080",
  "sub": "1234567890",
  "name": "Alice Admin",
  "roles": ["admin"],
  "iat": 1516239022,
  "exp": 1516242622
}
```
