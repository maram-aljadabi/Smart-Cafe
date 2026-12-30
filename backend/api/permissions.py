"""
Custom permissions for the Smart Cafe API.

This module contains custom permission classes that implement role-based access control.
Follows SOLID principles by separating permission concerns.
"""

from rest_framework import permissions


class IsAdminUser(permissions.BasePermission):
    """
    Permission class to check if user is admin.
    
    Implements Single Responsibility Principle by focusing only on admin checks.
    """
    
    def has_permission(self, request, view):
        """
        Check if user has admin permissions.
        
        Args:
            request: HTTP request object
            view: API view object
            
        Returns:
            bool: True if user is admin, False otherwise
        """
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.is_admin_user
        )


class IsCashierUser(permissions.BasePermission):
    """
    Permission class to check if user is cashier.
    """
    
    def has_permission(self, request, view):
        """
        Check if user has cashier permissions.
        
        Args:
            request: HTTP request object
            view: API view object
            
        Returns:
            bool: True if user is cashier, False otherwise
        """
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.is_cashier
        )


class IsCustomerUser(permissions.BasePermission):
    """
    Permission class to check if user is customer.
    """
    
    def has_permission(self, request, view):
        """
        Check if user has customer permissions.
        
        Args:
            request: HTTP request object
            view: API view object
            
        Returns:
            bool: True if user is customer, False otherwise
        """
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.is_customer
        )


class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Permission class that allows admin users full access and read-only for others.
    
    Implements Strategy pattern for different permission strategies.
    """
    
    def has_permission(self, request, view):
        """
        Check permission based on HTTP method and user role.
        
        Args:
            request: HTTP request object
            view: API view object
            
        Returns:
            bool: Permission granted or denied
        """
        # Read permissions for any authenticated user
        if request.method in permissions.SAFE_METHODS:
            return request.user and request.user.is_authenticated
        
        # Write permissions only for admin users
        return (
            request.user and 
            request.user.is_authenticated and 
            request.user.is_admin_user
        )


class IsAdminOrCashierOrReadOnly(permissions.BasePermission):
    """
    Permission class that allows admin/cashier users full access and read-only for others.
    """
    
    def has_permission(self, request, view):
        """
        Check permission based on HTTP method and user role.
        
        Args:
            request: HTTP request object
            view: API view object
            
        Returns:
            bool: Permission granted or denied
        """
        # Read permissions for any authenticated user
        if request.method in permissions.SAFE_METHODS:
            return request.user and request.user.is_authenticated
        
        # Write permissions for admin and cashier users
        return (
            request.user and 
            request.user.is_authenticated and 
            (request.user.is_admin_user or request.user.is_cashier)
        )


class IsOwnerOrAdminOrCashier(permissions.BasePermission):
    """
    Permission class for object-level permissions.
    
    Allows users to access their own objects, and admin/cashier to access all.
    """
    
    def has_permission(self, request, view):
        """
        Check general permission.
        
        Args:
            request: HTTP request object
            view: API view object
            
        Returns:
            bool: Permission granted or denied
        """
        return request.user and request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        """
        Check object-level permission.
        
        Args:
            request: HTTP request object
            view: API view object
            obj: Object being accessed
            
        Returns:
            bool: Permission granted or denied
        """
        # Admin and cashier can access any object
        if request.user.is_admin_user or request.user.is_cashier:
            return True
        
        # Check if object has a user field and user owns it
        if hasattr(obj, 'user') and obj.user == request.user:
            return True
        
        # Check if object is the user itself
        if obj == request.user:
            return True
        
        return False


class IsAdminOrOwner(permissions.BasePermission):
    """
    Permission class that allows admin users full access and users to access their own objects.
    """
    
    def has_permission(self, request, view):
        """
        Check general permission.
        
        Args:
            request: HTTP request object
            view: API view object
            
        Returns:
            bool: Permission granted or denied
        """
        return request.user and request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        """
        Check object-level permission.
        
        Args:
            request: HTTP request object
            view: API view object
            obj: Object being accessed
            
        Returns:
            bool: Permission granted or denied
        """
        # Admin can access any object
        if request.user.is_admin_user:
            return True
        
        # Check if object has a user field and user owns it
        if hasattr(obj, 'user') and obj.user == request.user:
            return True
        
        # Check if object is the user itself
        if obj == request.user:
            return True
        
        return False