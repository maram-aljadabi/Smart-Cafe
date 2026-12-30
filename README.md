# Smart Café

**A full-stack café ordering and management application**

Smart Café is an academic software development project that connects customer ordering, cashier operations and administrative management in one web application. It also includes an experimental machine-learning recommendation service.

## Features

| Area | Functionality |
| --- | --- |
| Customer | Menu browsing, shopping cart, order creation and order history |
| Cashier | Order processing, status updates and payment recording |
| Administration | Products, categories, users, orders and dashboard analytics |
| Reporting | Order and payment exports |
| Recommendations | Flask integration and a local ML preprocessing, training and prediction pipeline |

The application uses role-based interfaces and a Django REST API. Payment recording is not a claim of a live payment-gateway integration.

## Screenshots

The following screenshots show the application's three role-based interfaces using demonstration data. The menu photographs are illustrative assets generated for the project.

### Customer — menu and ordering

![Customer menu with products, category filters and cart controls](docs/screenshots/customer-menu.png)

### Cashier — order management

![Cashier dashboard with order status summaries and active order cards](docs/screenshots/cashier-orders.png)

### Administrator — overview

![Administrator dashboard with navigation, summary cards and quick actions](docs/screenshots/admin-dashboard.png)

## Technology stack

- **Frontend:** React 18, TypeScript, Vite, Radix UI
- **Backend:** Python, Django REST Framework, Django, JWT authentication
- **Database:** SQLite for local development
- **Machine learning:** Flask, scikit-learn, pandas, NumPy
- **Testing:** Django/pytest and Playwright test sources

## Architecture

    React web app (customer / cashier / admin)
                       |
                  REST + JWT
                       |
             Django REST Framework
                  |          |
                SQLite   Flask ML service (optional)
                              |
                      Local training artifacts

## Get started locally

Prerequisites: Python 3.11, Node.js 18 or newer, and npm.

### Backend

From the repository root:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

On macOS/Linux, activate the environment with `source .venv/bin/activate` and copy the example with `cp .env.example .env`. Choose your own secret key in the local .env file.

The API is served at http://127.0.0.1:8000/api/ and Django admin at http://127.0.0.1:8000/admin/.

### Frontend

In a separate terminal, from the repository root:

```powershell
cd Frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Visit http://localhost:3000. The frontend uses the real Django API by default. To use a different endpoint, set `VITE_API_BASE_URL` in the frontend environment file.

For a frontend-only demonstration (without Django), enable mock data in development mode by setting `VITE_USE_MOCK_DATA=true` before starting Vite. The demo accounts are `1111` (customer), `2222` (cashier), and `3333` (administrator), with password `1234`. Mock data is disabled by default and cannot be enabled in a production build.

Optional sample records can be created in a disposable local development database using `python manage.py setup_demo_data`. Do not use its demo accounts in a shared or production deployment.

## Machine learning

The repository includes the source for data preparation, feature engineering, model training, prediction and the Flask recommendation API. The ML service needs a suitable authorized dataset and locally trained artifacts. Datasets, exports, database files and serialized models are not included for privacy. The core ordering app can be explored separately from the recommendation service.

## Repository structure

```text
Smart-Cafe/
├── backend/
│   ├── authentication/     # User model and authentication endpoints
│   ├── api/                # Application models, serializers and endpoints
│   ├── ai_services/        # Experimental ML and recommendation service
│   ├── smart_cafe/         # Django configuration
│   ├── data/               # Data loaders (no private datasets)
│   └── tests/              # Backend tests
├── Frontend/
│   ├── src/                # React interfaces and services
│   ├── public/             # PWA assets
│   └── tests/              # Playwright tests
├── docs/                   # Architecture and project notes
└── LICENSE
```

## Testing

The source includes automated tests. Run them locally when dependencies are installed:

```powershell
# From backend/
python manage.py test

# From Frontend/
npm run build
npx playwright install
npm run test:e2e
```

The Playwright tests may require the local services to be running. The current portfolio cleanup was a static review; no build, runtime test or ML training result is claimed.

## Project status

Educational prototype. Installation and deployment should be validated before use. Docker and deployment scripts are retained as experimental configuration, not a verified production deployment. The project is not intended for processing real customer or payment data without additional security review.

## Attribution

- [UI and image attributions](Frontend/src/Attributions.md)
- [License](LICENSE)