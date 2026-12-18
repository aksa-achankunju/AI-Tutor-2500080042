# AI Tutor Frontend

React + Vite frontend prototype for a Generative AI learning app. It includes a public landing page, learner registration and sign-in, learner and administrator workspaces, and an in-memory learner CRUD preview.

## Run locally

```powershell
npm install
npm run dev
```

Vite prints the local URL after startup. Run the available checks with:

```powershell
npm run lint
npm run build
```

## Frontend-only behavior

- Registration uses browser validation and then routes to learner sign-in. Registration data is not saved.
- The sign-in role selection routes to the learner or admin workspace; credentials are not checked or sent.
- Admin learner records can be created, viewed, updated, deleted, and searched in React state. Changes reset on refresh.
- There is no API or backend connection yet.

For route details, project structure, reuse instructions, and suggested FastAPI integration steps, see the [repository README](../../README.md).
