## Instructions

- If something is ambiguous or unclear, ask for clarifications - do not silently make assumptions.
- Do not add tests unless explicitly asked to.
- Do not implement changes unless explicitly asked to.
- Game is by default running on http://localhost:3000/ - do not use browser (including headless tools) to verify your changes unless explicitly asked to. Running the test suite from the repository root (`pnpm --dir test test run`) is always allowed.
- Do not stage your changes unless explicitly asked to.
- Do not add comments unless necessary or explicitly asked to. Comment why (non-obvious things), not what or how.
- Don't worry about formatting when writing code - the project's formatter (`pnpm run check` in root folder) will handle formatting. If unrelated files change after running the formatter, leave those changes be.
- When adding HTML, keep your markup minimal. Don't add aria-* attributes unless explicitly asked to.

## Project Command

- Run `pnpm run compile` in the **root** folder to compile TypeScript
- Run `pnpm run check` in the **root** folder to apply formatting and lint fixes.
- Run `pnpm run ci` in the **root** folder to check formatting and lint without modifying files.

When running `pnpm` command, prefer approved elevated execution (Codex), especially if you get Corepack `EPERM` error.
