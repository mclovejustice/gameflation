# Audit remediation: progress checklist

Branch: `audit-remediation` (from main at fdf5c99). Nothing here is merged or deployed.
Brief: ChatGPT audit of 29 Dec 2026. Update this file at the end of every working session.

| # | Item | State |
|---|------|-------|
| 1 | Regional release dates | DONE for 884 dates; 93 records still open in docs/audit-unresolved.csv |
| 2 | Franchise price inconsistencies | DONE: one resolver (`resolveFranchisePrices` in scripts/build.js) |
| 3 | Wrong franchise references | DONE: explicit refs only, fuzzy matching removed |
| 4 | Release year vs price observation year | DONE |
| 5 | Estimated price transparency | NOT DOING: owner confirmed 29 Dec that estimates stay unlabelled until sourced |
| 6 | Wrong box art | DONE for everything found on the contact sheets |
| 7 | Search bugs | DONE |
| 8 | Calculator bugs | DONE |
| 9 | Handheld sorting message | DONE |
| 10 | Build resilience and cleanup | DONE |
| 11 | Retro store | NO CHANGE: needs owner's affiliate links |
| 12 | Test coverage | DONE (12 new checks); WebKit not available, no CI workflow added |
