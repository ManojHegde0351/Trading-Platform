Express API server for the trading-platform project

How to run

1. Install dependencies (project root):
   npm install

2. Start the Express server (from project root):
   npm run server

Environment

- Set `MONGODB_URI` to point to your MongoDB.
- Optionally set `CLIENT_ORIGIN` to the frontend origin (default: http://localhost:3000).
- Optionally set `EXPRESS_PORT` to change the server port (default: 4000).

Notes

- The express server exposes the same routes as the Next API handlers under /api/* so the frontend can use them instead of Next's API routes.
- Make sure to update the frontend fetch base URL if you run the server on a different origin/port and handle CORS + credentials accordingly.
