"""
App configuration for API app.

This module contains the app configuration for the API application.
"""

from django.apps import AppConfig


class ApiConfig(AppConfig):
    """Configuration for the API app."""
    
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'api'
    verbose_name = 'Smart Cafe API'
    
    def ready(self):
        """
        Perform initialization when the app is ready.
        
        This method is called when Django starts up and the app is ready.
        Can be used for importing signals or other initialization tasks.
        """
        # Import signals if needed
        pass