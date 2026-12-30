"""
Integration tests for AI service
Tests the complete flow: Flask AI → Django → React
"""

import requests
import json
import time
import sys
from typing import Dict, Any, Optional

# Configuration
FLASK_AI_URL = "http://localhost:5001"
DJANGO_API_URL = "http://localhost:8000/api"
TEST_USER_TOKEN = None  # Will be set after login

def test_flask_ai_health():
    """Test Flask AI health endpoint"""
    print("🔍 Testing Flask AI Health...")
    try:
        response = requests.get(f"{FLASK_AI_URL}/ai/health", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Flask AI Health: {data['status']}")
            print(f"   Artifacts loaded: {data['artifacts_loaded']}")
            print(f"   Models: {data['models']}")
            return True
        else:
            print(f"❌ Flask AI Health failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Flask AI Health error: {e}")
        return False

def test_flask_ai_recommendations():
    """Test Flask AI recommendations endpoint"""
    print("🔍 Testing Flask AI Recommendations...")
    try:
        data = {"user_id": "1", "n": 3}
        response = requests.post(
            f"{FLASK_AI_URL}/ai/recommendations",
            json=data,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Flask AI Recommendations: {result['count']} recommendations")
            print(f"   User: {result['user_id']}")
            print(f"   Generated: {result['generated_at']}")
            return True
        else:
            print(f"❌ Flask AI Recommendations failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Flask AI Recommendations error: {e}")
        return False

def login_to_django():
    """Login to Django and get JWT token"""
    print("🔍 Logging into Django...")
    try:
        # Try to login with test credentials
        login_data = {
            "username": "admin",  # or your test user
            "password": "admin123"  # or your test password
        }
        response = requests.post(
            f"{DJANGO_API_URL}/auth/login/",
            json=login_data,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        if response.status_code == 200:
            data = response.json()
            global TEST_USER_TOKEN
            TEST_USER_TOKEN = data.get('access')
            print("✅ Django login successful")
            return True
        else:
            print(f"❌ Django login failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Django login error: {e}")
        return False

def test_django_ai_health():
    """Test Django AI health endpoint"""
    print("🔍 Testing Django AI Health...")
    if not TEST_USER_TOKEN:
        print("❌ No authentication token available")
        return False
    
    try:
        headers = {
            "Authorization": f"Bearer {TEST_USER_TOKEN}",
            "Content-Type": "application/json"
        }
        response = requests.get(f"{DJANGO_API_URL}/ai/health/", headers=headers, timeout=10)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Django AI Health: {data['status']}")
            print(f"   Django integration: {data['django_integration']}")
            print(f"   AI service status: {data['ai_service']['status']}")
            return True
        else:
            print(f"❌ Django AI Health failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Django AI Health error: {e}")
        return False

def test_django_ai_recommendations():
    """Test Django AI recommendations endpoint"""
    print("🔍 Testing Django AI Recommendations...")
    if not TEST_USER_TOKEN:
        print("❌ No authentication token available")
        return False
    
    try:
        headers = {
            "Authorization": f"Bearer {TEST_USER_TOKEN}",
            "Content-Type": "application/json"
        }
        data = {"n": 3}
        response = requests.post(
            f"{DJANGO_API_URL}/ai/recommendations/",
            json=data,
            headers=headers,
            timeout=15
        )
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Django AI Recommendations: {result['ai_recommendations']['count']} recommendations")
            print(f"   User: {result['user_name']} (ID: {result['django_user_id']})")
            print(f"   Django integration: {result['django_integration']}")
            return True
        else:
            print(f"❌ Django AI Recommendations failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Django AI Recommendations error: {e}")
        return False

def test_django_ai_cached():
    """Test Django AI cached recommendations endpoint"""
    print("🔍 Testing Django AI Cached Recommendations...")
    if not TEST_USER_TOKEN:
        print("❌ No authentication token available")
        return False
    
    try:
        headers = {
            "Authorization": f"Bearer {TEST_USER_TOKEN}",
            "Content-Type": "application/json"
        }
        response = requests.get(
            f"{DJANGO_API_URL}/ai/recommendations/cached/?n=3",
            headers=headers,
            timeout=10
        )
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Django AI Cached: {data['status']}")
            if data['status'] == 'success':
                print(f"   Source: {data['source']}")
                print(f"   Recommendations: {len(data['data']['ai_recommendations']['recommendations'])}")
            return True
        elif response.status_code == 404:
            print("⚠️  Django AI Cached: No cached recommendations (expected if not generated yet)")
            return True
        else:
            print(f"❌ Django AI Cached failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Django AI Cached error: {e}")
        return False

def run_all_tests():
    """Run all integration tests"""
    print("🚀 Starting AI Integration Tests")
    print("=" * 50)
    
    tests = [
        ("Flask AI Health", test_flask_ai_health),
        ("Flask AI Recommendations", test_flask_ai_recommendations),
        ("Django Login", login_to_django),
        ("Django AI Health", test_django_ai_health),
        ("Django AI Recommendations", test_django_ai_recommendations),
        ("Django AI Cached", test_django_ai_cached),
    ]
    
    results = []
    for test_name, test_func in tests:
        print(f"\n📋 Running: {test_name}")
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} crashed: {e}")
            results.append((test_name, False))
        time.sleep(1)  # Brief pause between tests
    
    # Summary
    print("\n" + "=" * 50)
    print("📊 Test Results Summary")
    print("=" * 50)
    
    passed = 0
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} {test_name}")
        if result:
            passed += 1
    
    print(f"\n🎯 Overall: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed! AI integration is working correctly.")
        return True
    else:
        print("⚠️  Some tests failed. Check the output above for details.")
        return False

if __name__ == "__main__":
    print("AI Integration Test Suite")
    print("Make sure Flask AI service and Django are running before starting tests.")
    print("Flask AI: http://localhost:5001")
    print("Django API: http://localhost:8000/api")
    print()
    
    # Check if services are running
    try:
        requests.get(FLASK_AI_URL, timeout=2)
        print("✅ Flask AI service is running")
    except:
        print("❌ Flask AI service is not running on http://localhost:5001")
        sys.exit(1)
    
    try:
        requests.get(f"{DJANGO_API_URL}/", timeout=2)
        print("✅ Django API is running")
    except:
        print("❌ Django API is not running on http://localhost:8000")
        sys.exit(1)
    
    print()
    success = run_all_tests()
    sys.exit(0 if success else 1)
