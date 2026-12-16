#Backend#

This is a backend using MERN STACK
https://app.eraser.io/workspace/zQT6GLKroQg2urx8heM7
## Vercel deployment

Import the repository root as one Vercel project. Both services are public.
Express (`app`) handles `/api/v1/*`. Vite (`frontend`) handles everything else.
The browser uses same-origin requests to `/api/v1`. No service bindings are needed.

Set these project environment variables for each deployment environment.

- `MONGODB_URL` with the database name
- `ACCESS_TOKEN_SECRET` and `ACCESS_TOKEN_EXPIRY`
- `REFRESH_TOKEN_SECRET` and `REFRESH_TOKEN_EXPIRY`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET`
- `CORS_ORIGIN` for the allowed web origin

Use `npx vercel dev --local` from the root with local credentials in an untracked
`.env`. Open `/` for VideoTube and `/api/v1/healthcheck` for the Express health
check. The health check tests HTTP availability only. Database connections
start on demand for other API requests.
