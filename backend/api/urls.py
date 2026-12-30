"""
URL patterns for API endpoints.

This module defines URL routing for all API endpoints.
Implements RESTful API design principles with proper URL structure.
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views
from . import views_ai

# Create router and register viewsets
router = DefaultRouter()
router.register(r'categories', views.CategoryViewSet)
router.register(r'products', views.ProductViewSet)
router.register(r'orders', views.OrderViewSet)
router.register(r'order-statuses', views.OrderStatusViewSet)
router.register(r'payment-methods', views.PaymentMethodViewSet)
router.register(r'payments', views.PaymentViewSet)
router.register(r'users', views.UserViewSet)

app_name = 'api'

urlpatterns = [
    # Additional API endpoints (must come BEFORE router URLs to avoid conflicts)
    path('dashboard/summary/', views.dashboard_summary, name='dashboard_summary'),
    path('dashboard/recent-orders/', views.recent_orders, name='recent_orders'),
    path('payments/quick/', views.quick_payment, name='quick_payment'),
    path('payments/export/', views.export_payments, name='export_payments'),
    path('export/', views.export_orders, name='export_orders_new'),
    path('analytics/dashboard/', views.analytics_dashboard, name='analytics_dashboard'),
    path('settings/', views.settings_view, name='settings'),
    path('test-export/', views.test_export, name='test_export'),
    # إضافة endpoint للاختبار XML
    path('xml-test/', views.xml_test_endpoint, name='xml_test'),
    
    # AI Integration endpoints
    path('ai/health/', views_ai.ai_health_check, name='ai_health'),
    path('ai/recommendations/', views_ai.get_ai_recommendations, name='ai_recommendations'),
    path('ai/recommendations/cached/', views_ai.get_cached_recommendations, name='ai_cached_recommendations'),
    path('ai/cache/clear/', views_ai.clear_ai_cache, name='ai_clear_cache'),
    
    # Include router URLs
    path('', include(router.urls)),
]