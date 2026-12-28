# Daybook To-Do List

[Open the Netlify demo](https://daybook-tasks-2038648964.netlify.app/) · [GitHub repository](https://github.com/sonij7636-commits/daybook-todo-api)

The demo saves tasks in your browser. Follow the local setup below to use Express and MongoDB.

## Frontend decisions

React's `useState` manages tasks, filters and pending requests. Each form keeps its own draft so a failed save leaves the text available for correction. A shared Fetch client handles JSON and HTTP errors. Search waits 250 ms after typing to reduce requests, and each task tracks its own pending edits so other rows remain usable.

Create, edit, complete, reopen, search, filter and delete tasks. The React client calls an Express API that stores tasks in MongoDB through Mongoose.

## Local setup

Install Node.js 22 with npm and start MongoDB locally, or use MongoDB Atlas. Clone the repository and open its root folder.

```sh
git clone https://github.com/sonij7636-commits/daybook-todo-api.git
cd daybook-todo-api
```

1. Copy [backend/.env.example](backend/.env.example) to `backend/.env`. Replace the local URI with your Atlas connection string if needed. Keep credentials in the backend environment.

   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/todo-list
   CLIENT_ORIGIN=http://127.0.0.1:5500,http://127.0.0.3:5500
   ```

2. From the repository root, start the API. [Server entry point](backend/server.js) connects to MongoDB before accepting requests.

   ```sh
   cd backend
   npm ci
   npm start
   ```

   Open http://127.0.0.1:5000/api/health and check for `{"status":"ok"}`.

3. Copy [frontend/.env.example](frontend/.env.example) to `frontend/.env`. Set `VITE_API_URL=http://localhost:5000/api`. In a second terminal at the repository root, run the following commands.

   ```sh
   cd frontend
   npm ci
   npm run dev
   ```

   Open http://127.0.0.1:5500/ and add a task. Refresh to check that it persists.

## VS Code Go Live and deployment

For Live Server, run `npm run build` in the installed frontend, open the repository root in VS Code and click **Go Live**. The workspace serves `frontend/dist` at http://127.0.0.3:5500/. Rebuild after source or environment changes. Stop any other server using that address first.

Go Live and Netlify serve the frontend only. Keep the API running for MongoDB access. For Netlify, configure the deployed API URL ending in `/api` as `VITE_API_URL` before building and add the website origin to the backend's `CLIENT_ORIGIN` list. A production build without an API URL or a visit with `?demo=1` uses browser storage. Those tasks stay in that browser and origin.

## API tests

After installing backend dependencies, run the tests from the repository root.

```sh
npm --prefix backend test
```

The [test runner](backend/test/postman.js) starts an isolated MongoDB database and API, checks CORS and runs 20 Postman requests through Newman. The first run may download MongoDB. Your configured database stays untouched.

To test manually, start the API with a test database, import the [Postman collection](backend/Daybook.postman_collection.json) and run it in order. The first request saves the task ID. The last checks that the deleted task returns 404. See the [API reference](backend/README.md) for endpoints and validation rules.

## React integration tests

After installing dependencies in both folders, run `npm --prefix frontend test` from the repository root. React Testing Library runs the app in jsdom against Express and temporary MongoDB. Tests verify saved changes after remounting, filtering, deletion, retry and draft preservation. A delayed response simulates overlapping searches. Run `npm --prefix frontend run build` to check the production build.

## Implementation challenges

- **Out-of-order responses.** Changing a search or filter can leave a slower request in flight. React cancels obsolete requests and ignores late responses. Successful writes refresh the current view through the [Fetch API client](frontend/src/api/taskApi.js).

- **Ambiguous filters.** Repeating a query parameter silently removed the filter and returned unrelated tasks. The controller now passes the original query to the service, which rejects repeated search or status values with HTTP 400.

- **Invalid or missing tasks.** [Routes](backend/src/routes/taskRoutes.js) dispatch requests to [controllers](backend/src/controllers/taskController.js). The [service](backend/src/services/taskService.js) validates IDs before querying MongoDB. Malformed IDs return 400 and missing records return 404.
- **Search punctuation.** The service escapes regular expression characters so searches such as `[test]` match literal text.
- **Hidden new tasks.** An active search or the Completed filter could hide a newly added task. After creation, the app clears the search and returns to All tasks.
- **Browser compatibility.** A fallback generates local IDs when randomUUID is unavailable. If browser storage is blocked, the app keeps edits in memory and warns that refreshing will discard them.
