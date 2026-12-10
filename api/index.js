// Vercel serverless function for every /api/* request: vercel.json rewrites /api/(.*) here, and
// Express still sees the original path (e.g. /api/v1/recipes).
// The Express app is built by `npm run build` (server/dist/vercel.js); see server/src/vercel.ts.
export { default } from '../server/dist/vercel.js';
