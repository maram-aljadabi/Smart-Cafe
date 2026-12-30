"""
Serializers for authentication app.

This module contains serializers for user authentication and registration.
Implements Data Transfer Object pattern for API communication.
"""

from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from .models import User


class UserRegistrationSerializer(serializers.ModelSerializer):
    """
    Serializer for user registration.
    
    Handles user creation with password validation and security measures.
    Implements Input Validation principle for security.
    """
    
    password = serializers.CharField(
        write_only=True,
        style={'input_type': 'password'}
    )
    password_confirm = serializers.CharField(
        write_only=True,
        style={'input_type': 'password'}
    )
    
    class Meta:
        model = User
        fields = ['name', 'phone', 'address', 'password', 'password_confirm']
        extra_kwargs = {
            'phone': {'help_text': 'Phone number in format: +1234567890'},
            'name': {'help_text': 'Full name of the user'},
            'address': {'help_text': 'Complete address for delivery'},
        }
    
    def validate_password(self, value):
        """
        Validate password with custom validation and clear error messages.
        
        Args:
            value (str): Password to validate
            
        Returns:
            str: Validated password
            
        Raises:
            serializers.ValidationError: If password validation fails
        """
        # List of common passwords (more accurate)
        common_passwords = [
            '123456', 'password', '123456789', '12345678', '12345', '1234567',
            '1234567890', 'qwerty', 'abc123', '111111', '123123', 'admin',
            'letmein', 'welcome', 'monkey', '1234', 'dragon', 'master',
            'hello', 'freedom', 'whatever', 'qazwsx', 'trustno1', '654321',
            'jordan23', 'harley', 'password1', 'superman', 'qwertyuiop',
            '123321', 'dallas', 'austin', 'thunder', 'taylor', 'matrix',
            'william', 'robert', 'jordan', 'jennifer', 'hunter', 'buster', 
            'soccer', 'hockey', 'killer', 'george', 'sexy', 'andrew', 
            'charlie', 'jessica', 'pepper', 'admin123', 'user123', 
            'test123', 'guest123', 'demo123', 'sample123'
        ]
        
        # Check password length first
        if len(value) < 6:
            raise serializers.ValidationError(
                "Password must be at least 6 characters long."
            )
        
        # Password complexity check removed - allow letters only, numbers only, or mixed
        
        # Common password check removed - allow common passwords
        
        return value

    def validate_phone(self, value):
        """
        Validate phone number uniqueness.
        
        Args:
            value (str): Phone number to validate
            
        Returns:
            str: Validated phone number
            
        Raises:
            serializers.ValidationError: If phone number already exists
        """
        if User.objects.filter(phone=value).exists():
            raise serializers.ValidationError(
                "This phone number is already registered. Please use another number or log in."
            )
        return value

    def validate(self, attrs):
        """
        Validate password confirmation and other fields.
        
        Args:
            attrs (dict): Serializer attributes
            
        Returns:
            dict: Validated attributes
            
        Raises:
            serializers.ValidationError: If validation fails
        """
        # Check password confirmation
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError(
                {"password_confirm": "Passwords do not match."}
            )
        
        # Check for duplicate phone number
        phone = attrs.get('phone')
        if phone and User.objects.filter(phone=phone).exists():
            raise serializers.ValidationError(
                {"phone": "This phone number is already registered. Please use another number or log in."}
            )
        
        return attrs
    
    def create(self, validated_data):
        """
        Create a new user instance.
        
        Args:
            validated_data (dict): Validated data from serializer
            
        Returns:
            User: Created user instance
        """
        validated_data.pop('password_confirm', None)
        user = User.objects.create_user(**validated_data)
        return user


class UserLoginSerializer(serializers.Serializer):
    """
    Serializer for user login.
    
    Handles user authentication with phone number and password.
    Implements security best practices for authentication.
    """
    
    phone = serializers.CharField()
    password = serializers.CharField(
        style={'input_type': 'password'},
        trim_whitespace=False
    )
    
    def validate(self, attrs):
        """
        Authenticate user with provided credentials.
        
        Args:
            attrs (dict): Login credentials
            
        Returns:
            dict: Validated attributes with user instance
            
        Raises:
            serializers.ValidationError: If authentication fails
        """
        phone = attrs.get('phone')
        password = attrs.get('password')
        
        if not phone or not password:
            raise serializers.ValidationError(
                'Must include "phone" and "password".',
                code='authorization'
            )
        
        try:
            user = authenticate(
                request=self.context.get('request'),
                username=phone,
                password=password
            )
            
            if not user:
                raise serializers.ValidationError(
                    'Unable to log in with provided credentials.',
                    code='authorization'
                )
            
            if not user.is_active:
                raise serializers.ValidationError(
                    'User account is disabled.',
                    code='authorization'
                )
            
            attrs['user'] = user
            return attrs
        except Exception as e:
            raise serializers.ValidationError(
                f'Authentication error: {str(e)}',
                code='authorization'
            )


class UserSerializer(serializers.ModelSerializer):
    """
    Serializer for User model data.
    
    Used for returning user information in API responses.
    Excludes sensitive information like password hash.
    """
    
    class Meta:
        model = User
        fields = ['id', 'name', 'phone', 'address', 'role', 'date_joined']
        read_only_fields = ['id', 'date_joined']
    
    def validate_phone(self, value):
        """
        Validate phone number format.
        """
        import re
        phone_pattern = r'^\+?[1-9]\d{8,14}$'
        if not re.match(phone_pattern, value):
            raise serializers.ValidationError(
                "Phone number must be entered in the format: '+999999999'. Up to 15 digits allowed."
            )
        return value


class UserCreateSerializer(UserSerializer):
    """Create a user with an explicitly supplied password."""

    password = serializers.CharField(write_only=True, min_length=8, trim_whitespace=False)

    class Meta(UserSerializer.Meta):
        fields = UserSerializer.Meta.fields + ['password']

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        try:
            validate_password(password, user=user)
        except ValidationError as exc:
            raise serializers.ValidationError({'password': list(exc.messages)})
        return User.objects.create_user(password=password, **validated_data)


class UserUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating user profile.
    
    Allows users to update their profile information.
    Implements validation for data integrity.
    """
    
    class Meta:
        model = User
        fields = ['name', 'address']
    
    def validate_name(self, value):
        """
        Validate user name.
        
        Args:
            value (str): Name to validate
            
        Returns:
            str: Validated name
            
        Raises:
            serializers.ValidationError: If name is invalid
        """
        if not value.strip():
            raise serializers.ValidationError("Name cannot be empty.")
        return value.strip()
    
    def validate_address(self, value):
        """
        Validate user address.
        
        Args:
            value (str): Address to validate
            
        Returns:
            str: Validated address
            
        Raises:
            serializers.ValidationError: If address is invalid
        """
        if not value.strip():
            raise serializers.ValidationError("Address cannot be empty.")
        return value.strip()