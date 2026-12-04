# Free Resume Builder
Static React + Vite app. No backend, no accounts; data lives in your browser (IndexedDB).

## Run locally
npm install && npm run dev

## Deploy to GitHub Pages
1. Create a GitHub repo and push this folder to the `main` branch.
2. Repo > Settings > Pages > Source: **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` builds and publishes automatically.

Uses `HashRouter` and `base: './'`, so it works under any repo path.
