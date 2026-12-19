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

- Presentation tier decision: Keep route components in `octofit-tracker/frontend/src/components`, use the shared API client for `/api` requests, and give every capability route explicit loading, success, empty, and accessible error states.
- Logic tier decision: Keep Express route handlers thin and put validation, aggregation, and workout-selection rules in `octofit-tracker/backend/src/services/octofitService.ts`. Never expose raw Mongoose cast errors; convert invalid IDs and missing resources into deliberate 4xx responses.
- Data tier decision: Define required, typed Mongoose fields in `octofit-tracker/backend/src/models`; seed representative users, teams, activities, and workouts while preserving unrelated records and making repeated seeds idempotent.
- Activity tracking approach: Validate `userId` and `teamId` as ObjectIds and verify that both referenced records exist. Store `user`, `team`, `type`, `minutes`, computed `points`, and `occurredAt`; return `400` for invalid input and `201` for creation.
- Team management approach: Require `name` and `mascot`, default `members` to an empty array, and retain submitted member IDs as ObjectIds. Reject missing names with `400`.
- Leaderboard approach: Aggregate activity `points` by team, join each team name, sort descending by `totalPoints`, and add a 1-based rank. Preserve deterministic order for ties if a tie rule is added later.
- Workout suggestions approach: Resolve the user by email, inspect that user's recent activity and `fitnessGoal`, and select the workout whose focus matches the goal or recent activity pattern. Include a human-readable reason and return `404` for unknown emails.

## Test plan

Run the smallest relevant suite after completing the corresponding tier, then run builds as integration checks.

1. Data tier: `npm run test:data --prefix octofit-tracker/backend`
   - Exercises Mongoose validation and idempotent seed behavior.
   - Current result: 4 failures and 1 pass. Validation is missing for `User`, `Team`, `Activity`, and `Workout`; the seed test currently passes.
2. Logic tier: `npm run test:api --prefix octofit-tracker/backend`
   - Exercises activity and team creation, deliberate invalid-input responses, leaderboard aggregation, and personalized suggestions.
   - Current result: 4 failures. Activity and team POST routes need implementation, leaderboard needs aggregation, and workout suggestions need user/activity-aware selection.
3. Presentation tier: `npm test --prefix octofit-tracker/frontend`
   - Exercises route rendering, API loading states, empty states, failures, and workout requests.
   - Current result: 15 failures because the capability routes still render implementation-pending placeholders.
4. Backend build: `npm run build --prefix octofit-tracker/backend`
   - Checks the Express/TypeScript implementation with `tsc --noEmit`.
   - Current result: passes.
5. Frontend build: `npm run build --prefix octofit-tracker/frontend`
   - Checks React/TypeScript and creates the Vite production bundle.
   - Current result: passes.
