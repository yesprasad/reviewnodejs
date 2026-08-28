# reviewnodejs

A small TypeScript Node.js monorepo designed to create realistic base-vs-PR changes for `appear_review` and `deep-graph` experiments.

## Structure

- `apps/api` — Express HTTP application and API tests
- `packages/domain` — business rules for projects and reviews
- `packages/shared` — shared result types and HTTP error helpers
- `swagger.json` — OpenAPI 3 contract for the API

## Local development

Requires Node.js 20+.

```bash
npm install
npm run validate
npm run dev
```

The API listens on `http://localhost:3000`. Check `GET /health`, `GET /projects`, and `GET /reviews/:id`. The OpenAPI document is served at `GET /swagger.json`.

## Review-tool workflow

1. Commit the initial state as the base branch.
2. Make a focused change in a branch and push it.
3. Open a pull request against the base branch.
4. Point the local webhook integration at the PR payload / changed files and let the review continue in the local `appear_review` folder.

No remote or GitHub integration is configured by this repository.
