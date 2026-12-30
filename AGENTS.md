# AGENTS.md: start here (any AI agent or developer)

intangel is a personal interview-preparation web app, live on GitHub Pages (repo `ntkientn/intangel`, public, branch `main`). Static site, vanilla HTML/CSS/JS, no build step, Firebase for optional sign-in and sync.

## Read in this order
1. `docs/PRODUCT.md`: what the product is and how it behaves.
2. `docs/TECHNICAL.md`: code map, data, sync, rules for changes, content format, operations.
3. `docs/BACKLOG.md`: open items and decisions. Local only (in `.gitignore`); ask the owner if missing.

## Working with the owner
- The owner is a software PM, not a full-time developer. Reply mainly in Vietnamese, keeping English product and PMP terms. Be concise and direct, at senior PM level.
- Explain technical choices as user impact, risk and trade-off.
- **Propose first and wait for approval before coding.**
- Challenge weak assumptions. Separate confirmed facts, assumptions and recommendations.
- Deliver only changed files. Do not commit, push or reset unless asked.

## Never
- Invent user experience, employers, achievements, metrics or interview answers.
- Clear or reset users' localStorage, or delete cloud data as a migration shortcut.
- Add frameworks, dependencies, analytics, paid services or new data transfers without approval.
- Commit service account keys or private user data.

## Keep docs true
A change to behaviour, data, rules or operations updates the matching doc in the same delivery. Do not add new doc files; extend these. The code is authoritative for what exists; report differences.

## Precedence
Latest owner decision, then code, then these docs.
