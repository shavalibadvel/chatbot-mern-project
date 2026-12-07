# XChat frontend (Milestone 2)

React + Vite, React Router, Context API, Firebase Realtime Database.

## Run it
1. Start the backend (see `../backend/README.md`) on port 5000.
2. In the Firebase console, create a project, then a **Realtime Database** (not Firestore).
   Paste `database.rules.json` into its **Rules** tab and publish.
3. Add a web app under Project settings, then `cp .env.example .env` and fill in the values.
   If the config shown has no `databaseURL`, copy it from the Realtime Database page.
4. `npm install`, then `npm start`. The app opens on http://localhost:3000.
5. In `assessment/cypress.config.js`, uncomment `baseUrl`, then:
   `cd assessment && npx cypress run --spec "cypress/e2e/frontend.cy.js"`

## What it expects from the backend
| Call | Used for |
|---|---|
| `POST /api/users/register` `{fullName, username, email, password}` | sign up |
| `POST /api/users/login` `{email, password}` | sets the `accessToken` cookie |
| `GET /api/users/me`, `GET /api/users/logout` | session |
| `GET /api/users/search?searchTerm=` | `data` is an array of users |
| `POST /api/rooms/init` `{otheruser}` | `data._id` is the room id |
| `GET /api/rooms/userrooms` | rooms, each with `users` **populated** |

Successful responses are `{ success, data }`. Errors should carry a `message`.

## Firebase layout
- `messages/{roomId}/{pushId}`: `{ content, senderId, timestamp }`
- `typing/{roomId}/{userId}`: `{ isTyping, timestamp }`
- `status/{userId}`: `{ online, lastSeen }`

## Troubleshooting
- **"Firebase is not configured"**: fill in `.env` and restart `npm start`.
- **Messages don't arrive**: check the database URL and the published rules.

## Security
The app logs in with your own JWT, not Firebase Auth, so the database rules cannot tell users apart.
Anyone with the database URL and a room id can read that room and add messages, and anyone can
change an online status. That is acceptable for coursework only. For real use, have the backend
issue Firebase custom tokens and restrict the rules to room members.

## Deploying (Milestone 3)
- Set `VITE_API_URL` to the backend's URL.
- Backend: set `CLIENT_ORIGIN` to the frontend's URL and `NODE_ENV=production`. Some browsers
  block cross-site cookies, so serving both from one domain is more reliable.
- Static host: rewrite all paths to `index.html` so `/login` and `/register` load.
