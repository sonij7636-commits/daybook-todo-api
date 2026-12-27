# Daybook To-Do List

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

Use a test database. Import the [Postman collection](backend/Daybook.postman_collection.json) and run all requests in order. The first request saves a task ID for the remaining checks. The final request verifies that reading the deleted task returns 404. See the [API reference](backend/README.md) for endpoints and validation rules.

With the API running, you can also run the collection from the repository root.

```sh
npx newman@6 run backend/Daybook.postman_collection.json
```

## Implementation challenges

- **Invalid or missing tasks.** [Routes](backend/src/routes/taskRoutes.js) dispatch requests to [controllers](backend/src/controllers/taskController.js). The [service](backend/src/services/taskService.js) validates IDs before querying MongoDB. Malformed IDs return 400 and missing records return 404.
- **Search punctuation.** The service escapes regular expression characters so searches such as `[test]` match literal text.
- **Hidden new tasks.** An active search or the Completed filter could hide a newly added task. After creation, the app clears the search and returns to All tasks.
- **Browser compatibility.** A fallback generates local IDs when randomUUID is unavailable. If browser storage is blocked, the app keeps edits in memory and warns that refreshing will discard them.
