# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Keep React routing and view components separate from API access. Use `src/api/client.ts` for fetches, and give every capability an accessible loading, success, empty, and error state.
- Logic tier decision: Keep Express route handlers thin and put validation and aggregation behavior in explicit service functions under `backend/src/services`. Return deliberate 4xx errors for invalid input instead of allowing database cast errors to become 500 responses.
- Data tier decision: Put required fields and relationships in Mongoose schemas, and use `backend/src/scripts/seed.ts` to create stable demo records with upserts without clearing existing application data.
- Activity tracking approach: Validate and resolve both IDs before creating an activity. Store the submitted user, team, type, and minutes, plus a positive computed points value and `occurredAt`; expose list and create behavior through `/api/activities`.
- Team management approach: Validate a non-empty team name and preserve the submitted mascot and member IDs. Add or list teams through `/api/teams` while keeping member relationships consistent in MongoDB.
- Leaderboard approach: Aggregate `Activity.points` by team, sort totals highest first, and add 1-based ranks to entries containing `teamName`, `totalPoints`, and `rank`.
- Workout suggestions approach: Resolve the user by the decoded email, match suggestions to the user's fitness goal or recent activity type, and explain the match in `reason`. Return a 404-style 4xx response when no user exists.

## Test plan

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend` — Failure means Mongoose validation, model relationships, or idempotent seed behavior is incomplete.
- API command: `npm run test:api --prefix octofit-tracker/backend` — Failure means route/service behavior, request validation, aggregation, or user-specific workout matching differs from the API contract.
- Frontend command: `npm test --prefix octofit-tracker/frontend` — Failure means a React view, API fetch, routing state, accessible loading state, empty state, or error state is incomplete.
- Backend build command: `npm run build --prefix octofit-tracker/backend` — Failure means the Express or Mongoose implementation has a TypeScript type or compilation error.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend` — Failure means the React, Vite, routing, or TypeScript implementation has a type or bundling error.
