# BConnect

BConnect is an all-in-one digital platform that connects people, businesses, landlords, tenants, service providers, and event organizers in one ecosystem.

## Features

-  Property listings
-  Marketplace
-  Business profiles
-  Service directory
-  Event management & ticketing
-  Secure payments
-  User dashboards
-  AI-powered assistance

## Technology

- HTML
- CSS
- JavaScript
- Node.js
- Express
- MongoDB

## Getting Started

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the application:
   ```bash
   npm start
   ```

## Railway deployment

This project includes a production `Dockerfile`, Railway configuration, and a
GitHub Actions workflow that publishes the image to GitHub Container Registry.

1. Push the repository to GitHub on the `main` or `master` branch.
2. In GitHub Actions, run **Publish BConnect container** or push a commit.
3. Set the published GHCR package visibility to **Public**.
4. In Railway, deploy the GitHub repository or use the public image:
   `ghcr.io/<github-owner>/<github-repository>:latest`
5. Add the required environment variables in Railway, including
   `MONGODB_URI`, `JWT_SECRET`, `SESSION_SECRET`, and the email settings.
   For image and video uploads, add `CLOUDINARY_URL` using the complete
   `cloudinary://...` value from your Cloudinary dashboard.
6. If the WhatsApp bot is enabled, add a Railway volume mounted at
   `/app/whatsapp-bot/auth_state` so pairing survives redeployments.

Railway supplies `PORT` automatically; the container listens on that port.

## Vercel deployment

This repository also includes a Vercel serverless adapter (`api/index.js`) and
`vercel.json`. To deploy it, import the GitHub repository in Vercel, keep the
project root at the repository root, and deploy with the default Node.js
settings. No build command is required.

Before the first production deploy, add the required environment variables in
Vercel for the Production environment. At minimum set `MONGODB_URI`,
`JWT_SECRET`, `SESSION_SECRET`, `NODE_ENV=production`, `APP_URL` to the final
HTTPS URL, and `ALLOWED_ORIGINS` to that same URL. Add the optional email,
Cloudinary, AI, M-Pesa, SMS, and push-notification variables from
`.env.example` as needed. Update `MPESA_CALLBACK_URL` to the deployed URL if
M-Pesa callbacks are enabled.

Vercel functions are ephemeral: local uploads are not persistent, so configure
Cloudinary for uploads. The WhatsApp bot is intentionally not started on
Vercel because it requires a persistent process and filesystem; run it on a
persistent service such as Railway instead. Scheduled cleanup and reconnect
loops should likewise be treated as best-effort in serverless deployments.

## Vision

BConnect aims to become a unified platform where people can discover services, manage properties, buy and sell products, attend events, and grow businesses from a single application.

## License

MIT License.
