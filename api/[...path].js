// Vercel serverless function for every /api/* request.
// The Express app is built by `npm run build` (server/dist/vercel.js); see server/src/vercel.ts.
export { default } from '../server/dist/vercel.js';
