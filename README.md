# Intangel

**Prepare with purpose. Speak with confidence.**

Intangel is a personal interview-preparation workspace. It helps candidates organize their real experience, prepare structured talking points, and quickly retrieve relevant material during an interview.

## Project status

**Stage:** Frontend foundation setup  
**MVP:** Software Project Manager interview preparation  
**Status:** Minimal React + Vite (JavaScript) scaffold with Tailwind CSS and React Router is in place; product features and Firebase integration have not started.

## Start here

1. Read [Project Context](docs/PROJECT_CONTEXT.md) for product scope and current status.
2. Read [Decision Log](docs/DECISIONS.md) before changing an established product or technical direction.
3. Follow [Agent Instructions](AGENTS.md) before using an AI coding agent.

## Product principles

- Help users communicate their own experience; never speak or invent experience for them.
- Optimize for clarity, confidence and fast retrieval during a live interview.
- Keep the UX simple, focused and low-friction.
- Preserve user-authored content exactly unless the user explicitly approves an edit.
- Build only what is within the agreed MVP scope.

## Development setup

**Prerequisites:** Node.js (v20+ recommended) and npm.

```bash
npm install
npm run dev
```

Available commands:
- `npm run dev` — start the local Vite dev server.
- `npm run build` — build the production bundle into `dist/`.
- `npm run preview` — preview the production build locally.

Environment variables:
- `.env.example` lists empty `VITE_FIREBASE_*` placeholders for future Spark-only Firebase integration. No Firebase project is required to run the current scaffold.
- Do not commit `.env` or `.env.local`.

## Working model

- **ChatGPT:** product and technical thinking, requirements clarification, trade-off analysis and independent review.
- **Gemini Antigravity:** repository-aware implementation, testing and debugging.
- **GitHub:** canonical source for code, project context and decisions.

## Repository map

- `AGENTS.md` — persistent instructions for coding agents.
- `docs/PROJECT_CONTEXT.md` — product scope, UX principles, technical direction and current status.
- `docs/DECISIONS.md` — decisions and unresolved questions.
- `index.html`, `vite.config.js`, `package.json` — frontend build and tooling configuration.
- `src/` — React + JavaScript application (`components/`, `context/`, `data/`, `pages/`).
