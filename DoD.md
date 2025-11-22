Definition of Done (DoD) - RentMate Project

Applies to all Product Backlog Items (PBIs).

A PBI is considered "Done" only when all of the following criteria are met:

1. Code Quality & Architecture

Backend: Written in Java (Spring Boot) following the Modular Monolith architecture.

Frontend: Written in ReactJS with TailwindCSS, utilizing the defined Component -> Hook -> Service pattern.

Clean Code: No "dead code," commented-out blocks, or TODOs left in the codebase.

Formatting: Adheres to the project's standard styling (e.g., Prettier for JS, Google Java Style for Backend).

Refactoring: Code is modular, low-coupling, and efficient; strictly separates business logic from controllers/views.

2. Testing

Unit Tests: - Backend: JUnit 5 tests added/updated.

Frontend: Jest/React Testing Library tests for new components.

Integration Tests: Verified against a local or Dockerized PostgreSQL instance (mirroring Supabase schema).

Execution: All tests (Unit & Integration) pass locally and on the CI pipeline without failures.

Coverage: Happy paths, edge cases, and negative scenarios are covered.

3. Security & Data

Security: Input validation verified; Authentication/Authorization checks (Spring Security) applied to all new endpoints.

Data Persistence: Database schema changes (migrations) are versioned and tested; data is stored correctly in PostgreSQL.

Secrets: No hardcoded secrets/API keys (e.g., Cloudinary, Mapbox keys) in the source code.

4. User Interface (UI/UX)

Responsiveness: UI looks and functions correctly on Desktop, Tablet, and Mobile (Tailwind breakpoints verified).

Accessibility: Basic a11y standards met (alt text on images, correct tab indexing).

Feedback: UI provides clear success/error messages to the user (no silent failures).

5. Documentation & Process

Docs: README, API documentation (Swagger/OpenAPI), and User Guide updated if the feature changes workflow.

Version Control: Work completed on a feature branch; PR is peer-reviewed and merged to main/develop with a clean history.

Project Management: GitHub Projects card updated; sub-tasks checked off; evidence (screenshots, test execution logs) attached to the issue.

6. Shippability

Demoable: Feature functions as intended in a demo environment.

Deployable: Build artifacts (JARs, static bundles) generate successfully via ./mvnw or npm build.