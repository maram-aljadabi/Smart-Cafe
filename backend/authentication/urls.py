"""
URL patterns for authentication app.

This module defines URL routing for authentication endpoints.
Implements RESTful API design principles.
"""

from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

app_name = 'authentication'

urlpatterns = [
    # Authentication endpoints
    path('register/', views.UserRegistrationView.as_view(), name='register'),
    path('signup/', views.UserRegistrationView.as_view(), name='signup'),  # إضافة مسار signup
    path('login/', views.UserLoginView.as_view(), name='login'),
    path('logout/', views.logout_view, name='logout'),
    
    # Token management
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # User profile endpoints
    path('profile/', views.UserProfileView.as_view(), name='profile'),
    path('user/', views.user_profile_view, name='user_profile'),
]