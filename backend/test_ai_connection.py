#!/usr/bin/env python
"""
Test script to verify Django-Flask AI Service connection
"""

import os
import sys
import django
import requests
import json

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'smart_cafe.settings')
django.setup()

from django.conf import settings
from api.views_ai import call_flask_ai_api

def test_flask_connection():
    """Test direct connection to Flask AI Service"""
    print("Testing direct connection to Flask AI Service...")
    
    try:
        response = requests.get('http://localhost:5000/ai/health', timeout=5)
        print(f"✅ Flask AI Service Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Flask Response: {data}")
            return True
        else:
            print(f"❌ Flask Error: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Flask Connection Error: {e}")
        return False

def test_django_flask_integration():
    """Test Django calling Flask AI Service"""
    print("\nTesting Django-Flask integration...")
    
    try:
        success, data, status_code, error = call_flask_ai_api('/ai/health', 'GET')
        if success:
            print(f"✅ Django-Flask Integration Status: {status_code}")
            print(f"✅ Django-Flask Response: {data}")
            return True
        else:
            print(f"❌ Django-Flask Error: {error}")
            return False
    except Exception as e:
        print(f"❌ Django-Flask Integration Error: {e}")
        return False

def test_ai_recommendations():
    """Test AI recommendations endpoint"""
    print("\nTesting AI recommendations...")
    
    try:
        # Test with proper user_id
        success, data, status_code, error = call_flask_ai_api('/ai/recommendations', 'POST', {'user_id': 'test_user', 'n': 3})
        if success:
            print(f"✅ AI Recommendations Status: {status_code}")
            print(f"✅ AI Recommendations Response: {data}")
            return True
        else:
            print(f"❌ AI Recommendations Error: {error}")
            return False
    except Exception as e:
        print(f"❌ AI Recommendations Error: {e}")
        return False

def main():
    """Main test function"""
    print("=" * 60)
    print("Django-Flask AI Service Connection Test")
    print("=" * 60)
    
    print(f"Django Settings:")
    print(f"  FLASK_AI_BASE_URL: {settings.FLASK_AI_BASE_URL}")
    print(f"  FLASK_AI_TIMEOUT: {settings.FLASK_AI_TIMEOUT}")
    print()
    
    # Test 1: Direct Flask connection
    flask_ok = test_flask_connection()
    
    # Test 2: Django-Flask integration
    integration_ok = test_django_flask_integration()
    
    # Test 3: AI recommendations
    recommendations_ok = test_ai_recommendations()
    
    print("\n" + "=" * 60)
    print("Test Results Summary:")
    print("=" * 60)
    print(f"Flask AI Service: {'✅ PASS' if flask_ok else '❌ FAIL'}")
    print(f"Django-Flask Integration: {'✅ PASS' if integration_ok else '❌ FAIL'}")
    print(f"AI Recommendations: {'✅ PASS' if recommendations_ok else '❌ FAIL'}")
    
    if all([flask_ok, integration_ok, recommendations_ok]):
        print("\n🎉 All tests passed! Django-Flask AI integration is working correctly.")
    else:
        print("\n⚠️  Some tests failed. Please check the configuration.")
    
    return all([flask_ok, integration_ok, recommendations_ok])

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
