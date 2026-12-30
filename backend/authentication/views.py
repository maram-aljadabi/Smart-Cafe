"""
Authentication views for Smart Cafe API.

This module contains API views for user authentication and registration.
Implements Strategy pattern through different authentication strategies.
"""

from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import login
from .models import User
from .serializers import (
    UserRegistrationSerializer,
    UserLoginSerializer,
    UserSerializer,
    UserUpdateSerializer
)


class UserRegistrationView(generics.CreateAPIView):
    """
    API view for user registration.
    
    Allows new users to register with the system.
    Implements security measures and input validation.
    """
    
    queryset = User.objects.all()
    serializer_class = UserRegistrationSerializer
    permission_classes = [AllowAny]
    
    def post(self, request, *args, **kwargs):
        """
        Handle user registration request.
        
        Args:
            request: HTTP request object
            
        Returns:
            Response: JSON response with user data and tokens
        """
        serializer = self.get_serializer(data=request.data)
        
        if serializer.is_valid():
            user = serializer.save()
            
            # Generate JWT tokens
            refresh = RefreshToken.for_user(user)
            access_token = refresh.access_token
            
            # Return user data and tokens
            user_serializer = UserSerializer(user)
            return Response({
                'user': user_serializer.data,
                'access': str(access_token),  # Change from 'token' to 'access' for Frontend compatibility
                'refresh': str(refresh),
                'message': 'User registered successfully'
            }, status=status.HTTP_201_CREATED)
        
        # Improve error handling and send clear messages
        error_response = {
            'error': 'Account creation failed',
            'details': serializer.errors
        }
        
        return Response(
            error_response, 
            status=status.HTTP_400_BAD_REQUEST
        )


class UserLoginView(generics.GenericAPIView):
    """
    API view for user login.
    
    Authenticates users and returns JWT tokens.
    Implements secure authentication with proper error handling.
    """
    
    serializer_class = UserLoginSerializer
    permission_classes = [AllowAny]
    
    def post(self, request, *args, **kwargs):
        """
        Handle user login request.
        
        Args:
            request: HTTP request object
            
        Returns:
            Response: JSON response with user data and tokens
        """
        try:
            serializer = self.get_serializer(
                data=request.data,
                context={'request': request}
            )
            
            if serializer.is_valid():
                user = serializer.validated_data['user']
                login(request, user)
                
                # Generate JWT tokens
                refresh = RefreshToken.for_user(user)
                access_token = refresh.access_token
                
                # Return user data and tokens
                user_serializer = UserSerializer(user)
                return Response({
                    'user': user_serializer.data,
                    'access': str(access_token),  # Change from 'token' to 'access' for Frontend compatibility
                    'refresh': str(refresh),
                    'message': 'Login successful'
                }, status=status.HTTP_200_OK)
            
            # Improve login error handling
            error_response = {
                'error': 'Login failed',
                'details': serializer.errors
            }
            
            return Response(
                error_response,
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception as e:
            return Response(
                {'error': f'Login failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class UserProfileView(generics.RetrieveUpdateAPIView):
    """
    API view for user profile management.
    
    Allows authenticated users to view and update their profile.
    Implements proper permission checks and data validation.
    """
    
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    
    def get_object(self):
        """
        Return the current user object.
        
        Returns:
            User: Current authenticated user
        """
        return self.request.user
    
    def get_serializer_class(self):
        """
        Return appropriate serializer class based on HTTP method.
        
        Returns:
            Serializer: Appropriate serializer class
        """
        if self.request.method in ['PUT', 'PATCH']:
            return UserUpdateSerializer
        return UserSerializer


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """
    API endpoint for user logout.
    
    Blacklists the refresh token to invalidate the session.
    
    Args:
        request: HTTP request object
        
    Returns:
        Response: JSON response confirming logout
    """
    try:
        refresh_token = request.data.get("refresh")
        if refresh_token:
            token = RefreshToken(refresh_token)
            token.blacklist()
        
        return Response({
            'message': 'Successfully logged out'
        }, status=status.HTTP_200_OK)
    
    except Exception as e:
        return Response({
            'error': 'Error logging out'
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_profile_view(request):
    """
    API endpoint to get current user profile.
    
    Args:
        request: HTTP request object
        
    Returns:
        Response: JSON response with user profile data
    """
    serializer = UserSerializer(request.user)
    return Response(serializer.data, status=status.HTTP_200_OK)