# Backend

The Django REST API handles authentication, role checks, menu resources, orders, recorded payments, reporting and integration with the optional Flask recommendation service.

See the [root README](../README.md) for local installation. Configure the backend with .env.example, migrate a new local database and create your own administrator account. Data and secrets are not committed.

Important entry points: `smart_cafe/settings.py`, `smart_cafe/urls.py`, `authentication/urls.py`, `api/urls.py`, and `ai_services/`.

Use `python manage.py test` for Django tests or `pytest` for the configured pytest suite. Test results have not been verified during the portfolio cleanup.