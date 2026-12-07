# XChat backend

Node.js, Express 5, MongoDB (Mongoose), JWT cookie auth, bcrypt.

## Run it
1. Have MongoDB running locally, or use a MongoDB Atlas connection string.
2. `cp .env.example .env`, then set `MONGO_URI` and `JWT_SECRET`.
   If you ran an earlier backend, use a **new database name** in `MONGO_URI`. Old documents
   don't match these schemas, and old rooms can stop the unique index from building.
3. `npm install`, then `npm start`. The API listens on port 5000.
4. In `assessment/cypress.config.js`, comment out `baseUrl`, then:
   `cd assessment && npm install && npx cypress run --spec "cypress/e2e/backend.cy.js"`

## Endpoints
| Method and path | Auth | Success |
|---|---|---|
| `POST /api/users/register` | no | 201, user |
| `POST /api/users/login` | no | 200, `{ user, accessToken }` and cookie |
| `GET /api/users/logout` | yes | 200, clears cookie |
| `GET /api/users/me` | yes | 200, user |
| `GET /api/users/search?searchTerm=` | yes | 200, users (newest 50 matches) |
| `POST /api/rooms/init` `{ otheruser }` | yes | 200, room with both users |
| `GET /api/rooms/userrooms` | yes | 200, rooms with users |

Auth is read from the `accessToken` cookie, or an `Authorization: Bearer` header.
Errors are `{ success: false, message }`.

## Behaviour to know about
- Logging out invalidates all of that user's tokens, on every device.
- Search includes the signed-in user, and a room with yourself is allowed, because
  `backend.cy.js` relies on both. The frontend hides you from its search results.
