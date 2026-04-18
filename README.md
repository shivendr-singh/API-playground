# API Playground

API Playground is a lightweight API playground built for speed, clarity, and a cleaner developer workflow than bulky API clients.

![API Playground preview](docs/preview.svg)

## What it does

- Build GET, POST, PUT, and DELETE requests in one screen
- Format and validate JSON bodies before sending
- View raw and pretty responses with timing and status metadata
- Reload previous requests from local history
- Switch between local environments with `{{variable}}` interpolation
- Import simple cURL commands into the request form
- Generate shareable links that preload a request and its active environment

## Why it stands out

- One-screen workflow with no routing and minimal clicks
- Local-first persistence for recent requests and active draft state
- Small, portfolio-friendly architecture with standalone Angular components
- Browser-native demo that can be hosted on GitHub Pages

## Architecture

- `RequestPanelComponent` handles request editing, JSON formatting, and cURL import
- `ResponsePanelComponent` focuses on response readability with raw and pretty modes
- `HistorySidebarComponent` keeps recent requests a click away
- `ApiService` wraps `HttpClient` and records timing plus response formatting
- `StateService` keeps request, response, environment, and history state in sync

## Local setup

```bash
npm install
npm start
```

To verify production output:

```bash
npm run build
```

## GitHub demo

The repository includes `.github/workflows/deploy.yml` for GitHub Pages deployment.

To enable the demo:

1. Push the repo to GitHub.
2. In repository settings, enable GitHub Pages with GitHub Actions as the source.
3. Push to `main` to trigger the deploy workflow.

The workflow builds with a repo-relative base href so the demo can be hosted at `https://<your-user>.github.io/<repo-name>/`.

Suggested GitHub presentation notes are in `docs/github-launch.md`.

## CORS note

This project sends requests directly from the browser. APIs that block cross-origin requests will fail unless they support CORS or you add a proxy layer later. That is expected browser behavior, not an app bug.

## Suggested next steps

1. Add request tabs for parallel exploration.
2. Add automated tests for cURL parsing, share URL loading, and environment interpolation.
3. Add a lightweight proxy option for APIs that do not expose CORS headers.
