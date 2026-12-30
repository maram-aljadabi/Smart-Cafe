"""
AI Views for Django - Integration with Flask AI API
Handles AI recommendations and health checks through Django REST API
"""

import requests
import logging
from django.conf import settings
from django.http import JsonResponse
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page
from django.core.cache import cache

logger = logging.getLogger(__name__)

# Flask AI API configuration
FLASK_AI_BASE_URL = getattr(settings, 'FLASK_AI_BASE_URL', 'http://localhost:5001')
FLASK_AI_TIMEOUT = getattr(settings, 'FLASK_AI_TIMEOUT', 10)


def call_flask_ai_api(endpoint, method='GET', data=None, timeout=FLASK_AI_TIMEOUT):
    """
    Call Flask AI API with error handling
    
    Args:
        endpoint: API endpoint (e.g., '/ai/health')
        method: HTTP method ('GET' or 'POST')
        data: Request data for POST requests
        timeout: Request timeout in seconds
        
    Returns:
        Tuple of (success, response_data, status_code, error_message)
    """
    try:
        url = f"{FLASK_AI_BASE_URL}{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if method.upper() == 'GET':
            response = requests.get(url, headers=headers, timeout=timeout)
        elif method.upper() == 'POST':
            response = requests.post(url, json=data, headers=headers, timeout=timeout)
        else:
            return False, None, 400, f"Unsupported HTTP method: {method}"
        
        # Check if request was successful
        if response.status_code == 200:
            return True, response.json(), response.status_code, None
        else:
            try:
                error_data = response.json()
                return False, error_data, response.status_code, error_data.get('error', {}).get('message', 'Unknown error')
            except:
                return False, None, response.status_code, f"HTTP {response.status_code}: {response.text}"
                
    except requests.exceptions.ConnectionError:
        return False, None, 503, "Flask AI service is not available"
    except requests.exceptions.Timeout:
        return False, None, 504, "Flask AI service timeout"
    except requests.exceptions.RequestException as e:
        return False, None, 500, f"Request error: {str(e)}"
    except Exception as e:
        return False, None, 500, f"Unexpected error: {str(e)}"


@api_view(['GET'])
@permission_classes([])
def ai_health_check(request):
    """
    Check AI service health status
    
    Returns:
        JSON response with AI service status
    """
    try:
        success, data, status_code, error = call_flask_ai_api('/ai/health')
        
        if success:
            return Response({
                'status': 'success',
                'ai_service': data,
                'django_integration': 'active'
            }, status=status.HTTP_200_OK)
        else:
            return Response({
                'status': 'error',
                'ai_service': 'unavailable',
                'error': error,
                'django_integration': 'active'
            }, status=status.HTTP_503_SERVICE_UNAVAILABLE)
            
    except Exception as e:
        logger.error(f"AI health check error: {str(e)}")
        return Response({
            'status': 'error',
            'ai_service': 'unavailable',
            'error': str(e),
            'django_integration': 'error'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def get_ai_recommendations(request):
    """
    Get AI-powered product recommendations for authenticated user
    
    Expected JSON body:
    {
        "n": 5  // optional, number of recommendations (1-50)
    }
    
    Returns:
        JSON response with personalized recommendations
    """
    try:
        # Get user ID from authenticated user
        user_id = str(request.user.id)
        
        # Get number of recommendations from request
        n = request.data.get('n', 5)
        
        # Validate n parameter
        if not isinstance(n, int) or n < 1 or n > 50:
            return Response({
                'error': {
                    'code': 'INVALID_PARAMETER',
                    'message': 'n must be an integer between 1 and 50',
                    'details': {'received_n': n}
                }
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Prepare data for Flask AI API
        flask_data = {
            'user_id': user_id,
            'n': n
        }
        
        # Call Flask AI API
        success, data, status_code, error = call_flask_ai_api('/ai/recommendations', 'POST', flask_data)
        
        if success:
            # Add Django-specific information
            response_data = {
                'user_id': user_id,
                'user_name': getattr(request.user, 'name', f'user_{user_id}'),
                'django_user_id': request.user.id,
                'ai_recommendations': data,
                'generated_at': data.get('generated_at'),
                'django_integration': 'success'
            }
            
            # Cache recommendations for 5 minutes
            cache_key = f"ai_recommendations_{user_id}_{n}"
            cache.set(cache_key, response_data, 300)  # 5 minutes
            
            return Response(response_data, status=status.HTTP_200_OK)
        else:
            return Response({
                'error': {
                    'code': 'AI_SERVICE_ERROR',
                    'message': f'AI service error: {error}',
                    'details': {
                        'user_id': user_id,
                        'ai_status_code': status_code
                    }
                }
            }, status=status.HTTP_503_SERVICE_UNAVAILABLE)
            
    except Exception as e:
        logger.error(f"AI recommendations error for user {request.user.id}: {str(e)}")
        return Response({
            'error': {
                'code': 'INTERNAL_ERROR',
                'message': 'Internal server error while getting recommendations',
                'details': {
                    'user_id': str(request.user.id),
                    'error': str(e)
                }
            }
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_cached_recommendations(request):
    """
    Get cached AI recommendations for authenticated user
    
    Query parameters:
    - n: number of recommendations (optional, default 5)
    
    Returns:
        JSON response with cached recommendations or error
    """
    try:
        user_id = str(request.user.id)
        n = int(request.GET.get('n', 5))
        
        # Validate n parameter
        if n < 1 or n > 50:
            return Response({
                'error': {
                    'code': 'INVALID_PARAMETER',
                    'message': 'n must be between 1 and 50',
                    'details': {'received_n': n}
                }
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Check cache
        cache_key = f"ai_recommendations_{user_id}_{n}"
        cached_data = cache.get(cache_key)
        
        if cached_data:
            return Response({
                'status': 'success',
                'source': 'cache',
                'data': cached_data
            }, status=status.HTTP_200_OK)
        else:
            return Response({
                'status': 'not_found',
                'message': 'No cached recommendations found',
                'suggestion': 'Call /api/ai/recommendations/ to generate new recommendations'
            }, status=status.HTTP_404_NOT_FOUND)
            
    except ValueError:
        return Response({
            'error': {
                'code': 'INVALID_PARAMETER',
                'message': 'n must be a valid integer',
                'details': {'received_n': request.GET.get('n')}
            }
        }, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        logger.error(f"Cached recommendations error for user {request.user.id}: {str(e)}")
        return Response({
            'error': {
                'code': 'INTERNAL_ERROR',
                'message': 'Internal server error while getting cached recommendations',
                'details': {'error': str(e)}
            }
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def clear_ai_cache(request):
    """
    Clear AI recommendations cache for authenticated user
    
    Returns:
        JSON response confirming cache clearing
    """
    try:
        user_id = str(request.user.id)
        
        # Clear all cached recommendations for this user
        cache_pattern = f"ai_recommendations_{user_id}_*"
        
        # Note: Django cache doesn't support pattern deletion by default
        # This is a simplified implementation
        cache_keys_to_clear = []
        for n in range(1, 51):  # Clear cache for n=1 to n=50
            cache_key = f"ai_recommendations_{user_id}_{n}"
            if cache.get(cache_key):
                cache_keys_to_clear.append(cache_key)
        
        # Clear found keys
        for key in cache_keys_to_clear:
            cache.delete(key)
        
        return Response({
            'status': 'success',
            'message': f'Cleared {len(cache_keys_to_clear)} cached recommendations for user {user_id}',
            'cleared_keys': cache_keys_to_clear
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        logger.error(f"Clear cache error for user {request.user.id}: {str(e)}")
        return Response({
            'error': {
                'code': 'INTERNAL_ERROR',
                'message': 'Internal server error while clearing cache',
                'details': {'error': str(e)}
            }
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
