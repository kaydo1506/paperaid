# Paperaid

Paperaid turns German bureaucracy into clear, step-by-step guides for immigrants, starting with Berlin.

It's also a growing full-stack project: web, mobile, backend, CI/CD and LLM integration, with a retrieval-augmented generation (RAG) assistant planned on top of the guides. Domain and trademark research are on hold until the idea proves itself; see [`docs/project-reference.md`](docs/project-reference.md).

## Status

Milestone 1 setup is in progress. See [`docs/project-reference.md`](docs/project-reference.md) for full scope, tech stack, roadmap and decision log.

## Getting started

```sh
nvm use
corepack enable
pnpm install
```

## Scripts

Run from the repo root; Turborepo fans each one out to every workspace that defines it.

| Command          | What it does                     |
| ---------------- | -------------------------------- |
| `pnpm dev`       | Run all apps in development mode |
| `pnpm build`     | Build all apps and packages      |
| `pnpm lint`      | Lint all apps and packages       |
| `pnpm typecheck` | Type-check all apps and packages |
| `pnpm test`      | Run all tests                    |

## Monorepo structure

pnpm workspaces + Turborepo, Node 24 LTS.

```
paperaid/
├─ apps/
│  └─ web/                 React Router 7 web app
│     (mobile/, api/ added as they're built)
│
└─ packages/
   ├─ libs/                 shared application code
   │  ├─ ai/                RAG assistant: Orama retrieval + LangChain/Claude generation
   │  ├─ app-config/        shared display name, app ID, URL scheme
   │  ├─ content/           guides + Zod schemas
   │  └─ ui-tokens/         design tokens: semantic color roles + theme (light/dark) logic
   │
   └─ tooling/              shared dev tooling, not shipped in any app
      ├─ eslint-config/     shared ESLint config
      └─ typescript-config/ shared tsconfig base
```

`packages/libs/*` holds code the apps depend on at runtime. `packages/tooling/*` holds config that every workspace extends but nothing imports as a library.
