# Architecture

The React frontend provides customer, cashier and administration interfaces. Its API service sends REST requests to Django, using JWT tokens for authenticated requests. Django manages the local SQLite data store and exposes an optional Flask-based recommendation integration.

## API entry points

The authoritative routes are in backend/smart_cafe/urls.py, backend/api/urls.py and backend/authentication/urls.py.

- /api/auth/ — registration, login, logout, token refresh, profile
- /api/categories/ and /api/products/ — menu resources
- /api/orders/ and /api/order-statuses/ — ordering
- /api/payment-methods/ and /api/payments/ — payment records
- /api/users/ — administration
- /api/dashboard/ and /api/analytics/ — dashboard and analytics
- /api/ai/ — optional recommendation integration

This project is a local educational prototype. Its test sources and deployment configuration should be validated before use with real data.