# AI Tutor Frontend

React + Vite frontend for the AI Tutor application. The frontend includes public learner registration and sign-in, learner and administrator workspaces, course and instructor administration, learning topics and materials management.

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

## Backend integration

The frontend uses the FastAPI backend through the shared API helper in `src/api.js`. Configure and start the backend first, then run the frontend. The Vite development proxy forwards `/api` requests to the backend configured in `vite.config.js`.

- Public registration creates learner accounts only.
- Administrators create instructor accounts and courses from the Admin Dashboard.
- Initial administrator setup is performed through the protected Swagger bootstrap endpoint. See the [repository README](../../README.md#user-roles-and-initial-administrator-setup).
- Authenticated API requests use the access token returned by the login endpoint.

The frontend displays request progress while API calls are pending. Actual operation availability depends on the backend being configured and running.
