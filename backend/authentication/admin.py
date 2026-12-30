"""
Admin configuration for authentication app.

This module configures Django admin interface for User model.
Implements proper admin interface design patterns.
"""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """
    Custom admin configuration for User model.
    
    Provides a clean and intuitive admin interface for user management.
    Follows Django admin best practices.
    """
    
    list_display = ['phone', 'name', 'role', 'is_active', 'date_joined']
    list_filter = ['role', 'is_active', 'is_staff', 'date_joined']
    search_fields = ['phone', 'name', 'address']
    ordering = ['-date_joined']
    
    fieldsets = (
        (None, {
            'fields': ('phone', 'password')
        }),
        ('Personal info', {
            'fields': ('name', 'address')
        }),
        ('Permissions', {
            'fields': ('role', 'is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')
        }),
        ('Important dates', {
            'fields': ('last_login', 'date_joined')
        }),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('phone', 'name', 'address', 'password1', 'password2', 'role'),
        }),
    )
    
    readonly_fields = ['date_joined', 'last_login']
    filter_horizontal = ['groups', 'user_permissions']
    
    def get_queryset(self, request):
        """
        Return queryset with optimized database queries.
        
        Args:
            request: HTTP request object
            
        Returns:
            QuerySet: Optimized queryset for admin interface
        """
        return super().get_queryset(request).select_related()