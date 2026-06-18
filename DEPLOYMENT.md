# Deployment

This document covers deployment instructions for the WriteSpace blogging platform.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Build for Production](#build-for-production)
- [Vercel Deployment](#vercel-deployment)
- [SPA Rewrite Configuration](#spa-rewrite-configuration)
- [Environment Variables](#environment-variables)
- [Other Hosting Platforms](#other-hosting-platforms)
- [CI/CD Recommendations](#cicd-recommendations)
- [Troubleshooting](#troubleshooting)

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm (included with Node.js)
- A [Vercel](https://vercel.com/) account (for Vercel deployment)
- A Git repository hosted on GitHub, GitLab, or Bitbucket

## Build for Production

WriteSpace uses [Vite](https://vitejs.dev/) as its build tool. To create a production build:

```bash
npm install
npm run build
```

- **Build command:** `vite build`
- **Output directory:** `dist/`
- **Sourcemaps:** Enabled (configured in `vite.config.js`)

The `dist/` directory will contain all static assets ready for deployment, including the `index.html` entry point, compiled JavaScript bundles, and CSS.

To preview the production build locally before deploying:

```bash
npm run preview
```

This starts a local static server serving the `dist/` directory at [http://localhost:4173](http://localhost:4173).

## Vercel Deployment

Vercel is the recommended deployment platform for WriteSpace. It auto-detects Vite projects and configures build settings automatically.

### Step-by-Step

1. **Push your code** to a Git repository on GitHub, GitLab, or Bitbucket.

2. **Import the project** in the [Vercel Dashboard](https://vercel.com/dashboard):
   - Click **"Add New…"** → **"Project"**.
   - Select your Git provider and authorize access if prompted.
   - Choose the repository containing the WriteSpace project.

3. **Configure build settings** (Vercel auto-detects these, but verify):
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`

4. **Deploy** — Click the **"Deploy"** button. Vercel will install dependencies, run the build, and deploy the application.

5. **Access your app** at the Vercel-provided URL (e.g., `https://your-project.vercel.app`).

### Automatic Deployments

Once connected, Vercel automatically deploys:

- **Production deployments** on every push to the `main` (or `master`) branch.
- **Preview deployments** on every push to other branches and on pull requests.

## SPA Rewrite Configuration

WriteSpace is a single-page application (SPA) using React Router for client-side routing. All routes must be redirected to `index.html` so that React Router can handle them.

The project includes a `vercel.json` file at the repository root with the following rewrite rule:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

This configuration ensures that:

- Direct navigation to any route (e.g., `/blogs`, `/admin`, `/login`) serves `index.html`.
- React Router then reads the URL and renders the correct page component.
- Static assets (JS, CSS, images) are still served normally because Vercel processes rewrites only when no static file matches the request path.

**Important:** Do not remove or modify `vercel.json` unless you understand the implications for client-side routing. Without this rewrite rule, refreshing or directly navigating to any route other than `/` will result in a 404 error.

## Environment Variables

WriteSpace does **not** require any environment variables for deployment. All data is persisted in the browser's `localStorage`, and there is no backend API or external service integration.

- No `.env` file is needed.
- No `VITE_*` environment variables are required.
- No API keys, database URLs, or secrets need to be configured.

If you extend the application in the future to include a backend API, you would add environment variables prefixed with `VITE_` (e.g., `VITE_API_URL`) and access them in the application via `import.meta.env.VITE_API_URL`. These can be configured in the Vercel Dashboard under **Project Settings** → **Environment Variables**.

## Other Hosting Platforms

WriteSpace can be deployed to any static hosting platform. The key requirement is that all routes must be redirected to `index.html` for client-side routing to work.

### Netlify

Create a `_redirects` file in the `public/` directory:

```
/*    /index.html   200
```

Or add a `netlify.toml` at the repository root:

```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### GitHub Pages

GitHub Pages does not natively support SPA rewrites. Use a `404.html` workaround:

1. Copy `dist/index.html` to `dist/404.html` after building.
2. GitHub Pages will serve `404.html` for all unmatched routes, allowing React Router to handle them.

### Nginx

Add the following to your Nginx server block:

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

### Apache

Add a `.htaccess` file to the `dist/` directory:

```apache
RewriteEngine On
RewriteBase /
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

### Docker (Static Server)

```dockerfile
FROM nginx:alpine
COPY dist/ /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

With an `nginx.conf`:

```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## CI/CD Recommendations

### Run Tests Before Deployment

Always run the test suite before deploying to catch regressions early:

```bash
npm test
```

This runs `vitest run`, which executes all unit tests for utilities, repositories, session management, route guards, and form validation.

### Recommended CI/CD Pipeline

Set up a CI/CD pipeline in your Git provider to automate testing and deployment:

#### GitHub Actions Example

Create `.github/workflows/ci.yml`:

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 18
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm test

      - name: Build
        run: npm run build
```

If you are deploying via Vercel's Git integration, Vercel handles the deployment step automatically after the CI pipeline passes.

### Pipeline Best Practices

1. **Install dependencies** — Use `npm ci` instead of `npm install` in CI for deterministic builds.
2. **Run tests** — Execute `npm test` to run the full Vitest test suite.
3. **Build** — Run `npm run build` to verify the production build succeeds.
4. **Deploy** — Let Vercel (or your hosting platform) handle deployment on successful builds.
5. **Preview deployments** — Use Vercel's preview deployments on pull requests to review changes before merging.

### Branch Strategy

- **`main`** — Production branch. Pushes trigger production deployments.
- **Feature branches** — Create branches for new features or fixes. Open pull requests to `main` for review and preview deployments.

## Troubleshooting

### 404 Errors on Page Refresh

If you see a 404 error when refreshing a page or navigating directly to a route:

- Verify that `vercel.json` is present at the repository root with the SPA rewrite rule.
- For other platforms, ensure the equivalent rewrite/redirect configuration is in place.

### Build Failures

If the build fails:

1. Ensure Node.js v18 or higher is installed.
2. Run `npm install` to install all dependencies.
3. Run `npm test` to check for test failures.
4. Run `npm run build` locally to reproduce the error.

### Blank Page After Deployment

If the deployed app shows a blank page:

- Check the browser console for JavaScript errors.
- Verify the `dist/` directory contains `index.html` and the compiled assets.
- Ensure the build command and output directory are correctly configured in your hosting platform.