#Backend#

This is a backend using MERN STACK
-[model link - (https://www.youtube.com/redirect?event=video_description&redir_token=QUZZTVljR1J2bEI2MDFPVEgzSlZtUW94UXpWR3xBTl9pYzRmdnAwZTg2ZDh2QnhJR0c1bFJ1NFNqbmZ3VWhTY0MtSWpNT09MVWdWekt5NElwNHF2S1IzVlBsRFdDQjR0RnNlV2JhZTVUbFR3THpwNmdGa1hYR1J3bVRhTldodVlM&q=https%3A%2F%2Fapp.eraser.io%2Fworkspace%2FYtPqZ1VogxGy1jzIDkzj%3Forigin%3Dshare&v=9B4CvtzXRpc)]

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
