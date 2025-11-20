Definition of Done (DoD)
Applies to all Product Backlog Items (PBIs) in the RentMate project.

A PBI is "Done" when:

All Acceptance Criteria are met and demonstrable.

Code is written in Java 21+ with Spring Boot, follows MVC pattern, and adheres to standard coding style (efficient, low coupling).

Code compiles and runs without errors/warnings using Maven (./mvnw).

Unit tests (JUnit 5) and integration tests (H2/MySQL) are added/updated, covering happy paths, edge cases, and negatives; all tests pass locally and on CI.

Security checks are in place (e.g., input validation, authN/authZ with Spring Security).

Data persistence is handled correctly (schema updates, no invalid data).

UI/UX is intuitive and responsive (HTML/CSS or React; basic accessibility).

Documentation is updated (README, SRS, user guide).

Work is on a feature branch using Gitflow; PR is peer-reviewed, merged to main/develop with frequent commits.

PBI is on GitHub Projects board with sub-tasks, assignees, and status updated; evidence (links, screenshots, test results) attached.

Feature is demoable, shippable, and runs on all team machines.

Refactoring applied if needed; no TODOs or dead code.