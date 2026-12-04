# Agent hooks
Create these in Kiro's Agent Hooks panel (the file format is Kiro-managed, so it is not hand-written here), then commit the generated files in this folder.
1. On save of `src/**/*.{ts,tsx}`: run `npm run typecheck` and report errors.
2. On save of `src/app/**/page.tsx`: check the page has a heading, no empty click handlers and no broken links.
3. On task completion in tasks.md: run `npm run build`.
