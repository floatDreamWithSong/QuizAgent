# Repository Guidelines

## Project Structure & Module Organization

- `app/`: Next.js App Router entry. `app/v1/` contains the main intelligent-question-agent UI and logic (`api`, `components`, `config`, `models`, `prompts`, `store`, `tools`, `types`, `utils`).
- `components/`: Shared UI (shadcn-style) and providers (e.g., `query-providers`, `theme-provider`).
- `lib/`: External integrations and singletons (e.g., Supabase client).
- `utils/`, `hooks/`: Project-level utilities and React hooks (e.g., `export-doc`, `use-mobile`).
- `docs/`: Supporting documentation (e.g., human-in-loop workflow, file upload usage).

## Build, Test, and Development Commands

- Install dependencies: `pnpm install`
- Run dev server (Turbopack): `pnpm dev`
- Build for production: `pnpm build`
- Start production server: `pnpm start`
- Lint the codebase: `pnpm lint`

Currently there is no dedicated test runner configured; when you add tests, document how to run them in your PR description.

## Coding Style & Naming Conventions

- Language: TypeScript with `strict` mode; React function components.
- Imports: Prefer the `@/*` alias for internal modules.
- Components: PascalCase (`ChatPageContent`, `HistorySelector`); hooks and utilities: camelCase (`useFile`, `exportDoc`).
- Formatting: Match existing files (2-space indentation, double quotes, trailing commas where appropriate). Run `pnpm lint` before committing.

## Testing Guidelines

- Add focused tests for non-trivial business logic (e.g., under `app/v1/utils` or new utility modules).
- Keep tests close to the code they cover (same folder or a nearby `__tests__` directory).
- For new features, describe manual test steps in the PR until an automated test harness is established.

## Commit & Pull Request Guidelines

- Commits: The repo is configured for Commitizen (`cz-emoji-chinese`). Prefer concise, imperative subjects and meaningful scope; using `npx cz` is recommended.
- Pull requests: Provide a clear summary, link related issues, include screenshots/GIFs for UI changes, list breaking changes, and note how reviewers can reproduce and verify your changes locally.

## Security & Configuration Tips

- Never commit secrets. Use `.env` for local development and keep `.env.example` up to date with required keys (e.g., Supabase, LLM providers).
- When changing agent prompts, tools, or APIs under `app/v1/`, ensure you do not log sensitive user content in `utils/logger.ts` or related telemetry.

