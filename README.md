# Daybook To-Do List

A MongoDB-backed to-do app with a React/Vite frontend and an Express REST API.

## Run locally

Install Node.js 18+ and start MongoDB. For backend-only use, complete steps 1 and 2.

1. Start MongoDB (local or Atlas) and configure `backend/.env`:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/todo-list
   CLIENT_ORIGIN=http://127.0.0.1:5500
   ```

2. In `backend`, run `npm install` and then `npm run dev`.
3. In `frontend`, run `npm install`, create `frontend/.env` with `VITE_API_URL=http://localhost:5000/api`, and run `npm run dev`.
4. Open the Vite URL shown in the terminal (usually `http://127.0.0.1:5500`).

Without a configured API URL, the production frontend uses sample tasks stored only in the browser. For production with MongoDB, set `MONGODB_URI` and `CLIENT_ORIGIN` in the backend host, and set `VITE_API_URL` to the deployed backend API URL when building the frontend. Never publish database credentials. API endpoint details are in [backend/README.md](./backend/README.md).

To preview the interface without MongoDB, open `http://127.0.0.1:5500/?demo=1`. This explicit demo mode starts with sample tasks and saves changes only in the browser's local storage; it does not call or populate the API.

## Deploy

1. Create a MongoDB Atlas database and allow connections from your backend host. Keep the connection string private.
2. Deploy the `backend` directory as a Node service (for example, on Render):
   - Build command: `npm install`
   - Start command: `npm start`
   - Environment variables: `MONGODB_URI` (Atlas connection string) and `CLIENT_ORIGIN` (the deployed frontend origin, such as `https://your-site.netlify.app`). Render provides `PORT`.
3. Deploy the `frontend` directory as a static site (for example, on Netlify):
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Environment variable: `VITE_API_URL=https://your-backend-host/api`
4. Redeploy the frontend after setting `VITE_API_URL`, then open the deployed site and verify creating, editing, completing, searching, filtering, and deleting tasks.

The Git ignore rules exclude `.env` files and installed dependencies; only the safe `.env.example` templates should be committed.

## Features

- Create, complete/reopen, edit through the API, and delete tasks.
- Search task titles and descriptions; filter all, active, and completed tasks.
- Input validation and readable loading/error states.

## Implementation decisions and challenges

The API is organized into routes, controllers, a service, and a Mongoose model to keep concerns separate. The frontend calls the API through one small fetch client and refreshes the displayed list after a successful mutation. Search text is safely escaped in MongoDB queries, and CORS is configurable for local and deployed frontend origins. A live MongoDB URI is required to exercise the API end-to-end.

## Test with Postman

Import [Daybook API](backend/Daybook.postman_collection.json) into Postman. Start the API and run the full collection in order with the Collection Runner. The collection uses `http://127.0.0.1:5000/api` by default. Change the collection variable `baseUrl` if needed.

The first request creates a task and saves its ID. Later requests read, edit, complete, search for and delete that task. The final request checks that the deleted task returns 404. Use a test database so an interrupted run cannot leave sample data in your working list.

To run the same checks from the project root with Newman, use `npx newman@6 run backend/Daybook.postman_collection.json`. See the [API reference](backend/README.md) for request fields and response codes.