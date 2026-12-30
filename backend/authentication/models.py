"""
Authentication models for the Smart Cafe application.

This module contains the custom User model and related authentication logic.
Implements Single Responsibility Principle by separating authentication concerns.
"""

from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.core.validators import RegexValidator


class UserManager(BaseUserManager):
    """
    Custom user manager for User model.
    Implements Factory pattern for user creation.
    """
    
    def create_user(self, phone, password=None, **extra_fields):
        """
        Create and save a regular User with the given phone and password.
        
        Args:
            phone (str): User's phone number
            password (str): User's password
            **extra_fields: Additional fields for user creation
            
        Returns:
            User: The created user instance
            
        Raises:
            ValueError: If phone number is not provided
        """
        if not phone:
            raise ValueError('The Phone field must be set')
        
        user = self.model(phone=phone, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user
    
    def create_superuser(self, phone, password=None, **extra_fields):
        """
        Create and save a SuperUser with the given phone and password.
        
        Args:
            phone (str): Admin user's phone number
            password (str): Admin user's password
            **extra_fields: Additional fields for user creation
            
        Returns:
            User: The created admin user instance
        """
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'admin')
        
        return self.create_user(phone, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """
    Custom user model for Smart Cafe system.
    
    This model replaces Django's default User model to meet specific requirements.
    Follows Single Responsibility Principle by focusing only on user authentication and data.
    """
    
    ROLE_CHOICES = [
        ('customer', 'Customer'),
        ('cashier', 'Cashier'),
        ('admin', 'Admin'),
    ]
    
    # Phone number validation regex
    phone_regex = RegexValidator(
        regex=r'^\+?[1-9]\d{8,14}$',
        message="Phone number must be entered in the format: '+999999999'. Up to 15 digits allowed."
    )
    
    name = models.CharField(max_length=100, help_text="User's full name")
    phone = models.CharField(
        validators=[phone_regex], 
        max_length=17, 
        unique=True,
        help_text="User's phone number (used as username)"
    )
    address = models.TextField(help_text="User's address for delivery orders")
    role = models.CharField(
        max_length=10, 
        choices=ROLE_CHOICES, 
        default='customer',
        help_text="User's role in the system"
    )
    
    # Django required fields
    is_staff = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    date_joined = models.DateTimeField(auto_now_add=True)
    
    objects = UserManager()
    
    USERNAME_FIELD = 'phone'
    REQUIRED_FIELDS = ['name', 'address']
    
    class Meta:
        db_table = 'users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'
        indexes = [
            models.Index(fields=['phone']),
            models.Index(fields=['role']),
        ]
    
    def __str__(self):
        """String representation of the User model."""
        return f"{self.name} ({self.phone})"
    
    def get_full_name(self):
        """Return the user's full name."""
        return self.name
    
    def get_short_name(self):
        """Return the user's short name."""
        return self.name.split()[0] if self.name else self.phone
    
    @property
    def is_customer(self):
        """Check if user is a customer."""
        return self.role == 'customer'
    
    @property
    def is_cashier(self):
        """Check if user is a cashier."""
        return self.role == 'cashier'
    
    @property
    def is_admin_user(self):
        """Check if user is an admin."""
        return self.role == 'admin'