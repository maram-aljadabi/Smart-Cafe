# Frontend

React and TypeScript web interface for customer, cashier and administrator workflows. Vite serves the local app on port 3000. The API client defaults to the local Django API; configure VITE_API_BASE_URL in .env if needed.

```bash
npm ci
npm run dev
npm run build
```

Playwright test sources can be run with `npm run test:e2e` after installing the browser dependencies and starting the required services. See the [root README](../README.md) for backend setup and [attributions](src/Attributions.md) for third-party components and photos.