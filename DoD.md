# Definition of Done (DoD) – RentMate Project

**Applies to all Product Backlog Items (PBIs).**  
A PBI is considered **“Done”** only when **all** of the following criteria are met.

---

## 1. Code Quality & Architecture

### Backend (Java – Spring Boot)
- Follows **Modular Monolith** architecture.
- Clear separation of layers: Controllers ↔ Services ↔ Domain.
- No dead code, commented-out code, or TODOs.
- **Password Hashing**: Utilizes BCrypt library for hashing passwords securely.

### Frontend (React + TailwindCSS)
- Follows the **Component → Hook → Service** pattern.
- UI logic extracted into hooks; data logic moved to services.
- Adheres to project styling conventions.

### General Code Quality
- No unused imports or redundant logic.
- Follows formatting standards:
  - **Prettier** for JS/TS.
  - **Google Java Style** for backend.
- Code is **modular**, low coupling, high cohesion.
- Business logic does not live in controllers or views.

---

## 2. Testing

### Unit Testing
- Backend: **JUnit 5** tests implemented or updated.
- Frontend: **Jest + React Testing Library** tests for new components.

### Integration Testing
- Run against local/Dockerized **PostgreSQL** that mirrors Supabase schema.
- All tests pass locally and on the CI pipeline.

### Coverage Requirements
- Includes:
  - Happy paths  
  - Edge cases  
  - Negative scenarios  
- No critical path left untested.

---

## 3. Security & Data

### Security
- Input validation added and verified.
- Authentication/Authorization applied to all new endpoints (Spring Security).
- No unprotected or unintentionally public endpoints.

### Data Persistence
- Schema changes include a migration script (versioned).
- Data stored correctly in PostgreSQL and verified.

### Secrets Management
- No hardcoded secrets or API keys.
- All sensitive data loaded via environment variables.

---

## 4. User Interface (UI/UX)

### Responsiveness
- UI displays correctly on **Desktop, Tablet, and Mobile**.
- Tailwind breakpoints confirmed.

### Accessibility
- Includes image `alt` text.
- Proper tab indexing and focus states.

### User Feedback
- Clear success/error messages (no silent failures).

---

## 5. Documentation & Process

### Documentation
- README updated when relevant.
- Swagger/OpenAPI reflects any endpoint changes.
- User Guide updated for workflow changes.

### Version Control
- Work done on a dedicated **feature branch**.
- PR is peer-reviewed and merged cleanly.
- No unnecessary commits or noise.

### Project Management
- GitHub Projects card updated.
- All subtasks completed.
- Evidence attached (screenshots, logs, test results).

---

## 6. Shippability

### Demo-Ready
- Feature functions correctly in a demo or staging environment.

### Deployable
- Backend builds successfully via `./mvnw package`.
- Frontend builds successfully via `npm run build`.

---
