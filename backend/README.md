# To-Do List API

A REST API for creating, searching, updating, completing, and deleting to-do tasks. It uses Express and MongoDB through Mongoose.

## Requirements

- Node.js 20.19 or newer (22 recommended)
- MongoDB locally or a MongoDB Atlas connection string

## Run locally

1. In `backend`, run `npm install`.
2. Create `backend/.env` with:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/todo-list
   CLIENT_ORIGIN=http://127.0.0.1:5500
   ```

   Replace `MONGODB_URI` with your Atlas URI when using MongoDB Atlas. `CLIENT_ORIGIN` may contain a comma-separated list of allowed frontend origins; leave it unset to allow any origin during local development.
3. Run `npm run dev` for development or `npm start` for production.

The API is available at `http://localhost:5000/api`; `GET /api/health` checks server status.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/tasks?search=term&status=all` | List tasks; status is `all`, `active`, or `completed` |
| POST | `/api/tasks` | Create a task with `{ "title": "...", "description": "..." }` |
| GET | `/api/tasks/:id` | Retrieve one task |
| PATCH | `/api/tasks/:id` | Update any of `title`, `description`, and `completed` |
| PUT | `/api/tasks/:id` | Update task fields (same partial-update behavior as PATCH) |
| DELETE | `/api/tasks/:id` | Delete a task |

Task responses contain a `task` or `tasks` property. Errors return `{ "error": "..." }`.

Creation returns 201, reads and edits return 200, and deletion returns 204 with an empty body. Invalid JSON, invalid IDs and invalid fields return 400. A valid ID with no matching task returns 404.

## Postman testing

Run `npm test` from `backend` after installing dependencies. The runner starts a temporary MongoDB instance and Express server, checks CORS, runs the [Postman collection](Daybook.postman_collection.json) through Newman and shuts both down. It ignores the database URI in your .env file. The first run may download MongoDB.

For manual testing, start the API with a test database, import the collection into Postman and run it in order. The default `baseUrl` is `http://127.0.0.1:5000/api`. The collection saves the new task ID and deletes that task before checking for a 404.

Supply each search and status parameter at most once. Repeated values return 400. When CLIENT_ORIGIN is configured, requests with a disallowed Origin return 403.

## Design notes and challenges

Malformed IDs and missing records can both look like failed database reads. The service validates the ID before querying and checks for a missing document afterwards. This lets clients distinguish a bad request from a deleted task.

The route/controller/service/model split keeps HTTP handling separate from task rules and database access. Input is validated before MongoDB writes, and search input is escaped before it is used as a regular expression. A useful setup consideration is allowing the frontend origin in CORS while keeping the database URI in an environment variable rather than source control.
