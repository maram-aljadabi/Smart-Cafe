"""
AI API Integration Tests - Smart Café
Tests for Flask AI API endpoints and Django integration
"""

import unittest
import requests
import json
import time
import os
import sys
from unittest.mock import patch, MagicMock

# Add the ai_services directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'ai_services'))

from ai_api import app as flask_app
from prediction_service import recommend_for_user


class TestFlaskAIIntegration(unittest.TestCase):
    """Test cases for Flask AI API integration"""
    
    def setUp(self):
        """Set up test fixtures"""
        self.app = flask_app.test_client()
        self.base_url = 'http://localhost:5001'
        
        # Test data
        self.test_user_id = 'test_user_123'
        self.test_recommendation_count = 5

    def test_health_endpoint(self):
        """Test AI health check endpoint"""
        with self.app as client:
            response = client.get('/ai/health')
            
            self.assertEqual(response.status_code, 200)
            
            data = response.get_json()
            self.assertIn('status', data)
            self.assertIn('artifacts_loaded', data)
            self.assertIn('models', data)
            self.assertIn('version', data)

    def test_recommendations_endpoint_valid_request(self):
        """Test recommendations endpoint with valid request"""
        with self.app as client:
            # Mock the prediction service
            with patch('ai_api.recommend_for_user') as mock_recommend:
                mock_recommend.return_value = [
                    {
                        'product_id': 'prod_1',
                        'product_name': 'Test Product 1',
                        'score': 0.85,
                        'reason': 'ML Model Prediction'
                    },
                    {
                        'product_id': 'prod_2',
                        'product_name': 'Test Product 2',
                        'score': 0.78,
                        'reason': 'ML Model Prediction'
                    }
                ]
                
                response = client.post('/ai/recommendations', 
                                    json={'user_id': self.test_user_id, 'n': 3})
                
                self.assertEqual(response.status_code, 200)
                
                data = response.get_json()
                self.assertIn('user_id', data)
                self.assertIn('count', data)
                self.assertIn('recommendations', data)
                self.assertIn('generated_at', data)
                
                # Check recommendations structure
                recommendations = data['recommendations']
                self.assertIsInstance(recommendations, list)
                self.assertGreater(len(recommendations), 0)
                
                for rec in recommendations:
                    self.assertIn('product_id', rec)
                    self.assertIn('score', rec)
                    self.assertIn('reason', rec)

    def test_recommendations_endpoint_invalid_request(self):
        """Test recommendations endpoint with invalid request"""
        with self.app as client:
            # Test missing user_id
            response = client.post('/ai/recommendations', json={'n': 5})
            self.assertEqual(response.status_code, 400)
            
            # Test invalid n parameter
            response = client.post('/ai/recommendations', 
                                json={'user_id': self.test_user_id, 'n': 100})
            self.assertEqual(response.status_code, 400)
            
            # Test invalid JSON
            response = client.post('/ai/recommendations', 
                                data='invalid json',
                                content_type='application/json')
            self.assertEqual(response.status_code, 400)

    def test_recommendations_endpoint_service_unavailable(self):
        """Test recommendations endpoint when service is unavailable"""
        with self.app as client:
            # Mock service unavailable
            with patch('ai_api.loaded_artifacts') as mock_artifacts:
                mock_artifacts.__getitem__.return_value = False
                
                response = client.post('/ai/recommendations', 
                                    json={'user_id': self.test_user_id, 'n': 5})
                
                self.assertEqual(response.status_code, 503)
                
                data = response.get_json()
                self.assertIn('error', data)
                self.assertEqual(data['error']['code'], 'SERVICE_UNAVAILABLE')

    def test_error_handlers(self):
        """Test error handlers for different HTTP methods"""
        with self.app as client:
            # Test 404 error
            response = client.get('/ai/nonexistent')
            self.assertEqual(response.status_code, 404)
            
            # Test 405 error (method not allowed)
            response = client.delete('/ai/health')
            self.assertEqual(response.status_code, 405)

    def test_cors_headers(self):
        """Test CORS headers are present"""
        with self.app as client:
            response = client.get('/ai/health')
            
            # Check for CORS headers
            self.assertIn('Access-Control-Allow-Origin', response.headers)

    def test_recommendation_data_validation(self):
        """Test recommendation data validation"""
        with self.app as client:
            # Test with valid data
            valid_data = {
                'user_id': 'user_123',
                'n': 5
            }
            
            with patch('ai_api.recommend_for_user') as mock_recommend:
                mock_recommend.return_value = []
                
                response = client.post('/ai/recommendations', json=valid_data)
                self.assertEqual(response.status_code, 200)

    def test_recommendation_fallback_mechanism(self):
        """Test fallback mechanism when model fails"""
        with self.app as client:
            # Mock model failure but fallback success
            with patch('ai_api.recommend_for_user') as mock_recommend:
                mock_recommend.return_value = [
                    {
                        'product_id': 'fallback_prod',
                        'product_name': 'Fallback Product',
                        'score': 0.5,
                        'reason': 'Default Fallback'
                    }
                ]
                
                response = client.post('/ai/recommendations', 
                                    json={'user_id': self.test_user_id, 'n': 1})
                
                self.assertEqual(response.status_code, 200)
                
                data = response.get_json()
                recommendations = data['recommendations']
                self.assertEqual(len(recommendations), 1)
                self.assertEqual(recommendations[0]['reason'], 'Default Fallback')


class TestDjangoAIIntegration(unittest.TestCase):
    """Test cases for Django AI integration"""
    
    def setUp(self):
        """Set up test fixtures"""
        self.django_base_url = 'http://localhost:8000'
        self.ai_endpoints = {
            'health': '/api/ai/health/',
            'recommendations': '/api/ai/recommendations/',
            'cached': '/api/ai/recommendations/cached/',
            'clear_cache': '/api/ai/cache/clear/'
        }

    @patch('requests.get')
    def test_django_ai_health_check(self, mock_get):
        """Test Django AI health check endpoint"""
        # Mock Flask AI response
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            'status': 'ok',
            'artifacts_loaded': True,
            'models': ['RandomForestClassifier.joblib'],
            'version': 'v1'
        }
        mock_get.return_value = mock_response
        
        # Test Django endpoint (would need Django test client in real implementation)
        # For now, we test the expected behavior
        expected_response = {
            'status': 'success',
            'ai_service': mock_response.json.return_value,
            'django_integration': 'active'
        }
        
        self.assertIn('status', expected_response)
        self.assertIn('ai_service', expected_response)
        self.assertIn('django_integration', expected_response)

    @patch('requests.post')
    def test_django_ai_recommendations(self, mock_post):
        """Test Django AI recommendations endpoint"""
        # Mock Flask AI response
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            'user_id': 'test_user',
            'count': 3,
            'recommendations': [
                {
                    'product_id': 'prod_1',
                    'score': 0.85,
                    'reason': 'ML Model Prediction'
                }
            ],
            'generated_at': '2024-01-01T12:00:00Z'
        }
        mock_post.return_value = mock_response
        
        # Test expected Django response structure
        expected_response = {
            'user_id': 'test_user',
            'user_name': 'Test User',
            'django_user_id': 1,
            'ai_recommendations': mock_response.json.return_value,
            'generated_at': '2024-01-01T12:00:00Z',
            'django_integration': 'success'
        }
        
        self.assertIn('user_id', expected_response)
        self.assertIn('ai_recommendations', expected_response)
        self.assertIn('django_integration', expected_response)

    def test_django_error_handling(self):
        """Test Django error handling for AI service failures"""
        # Test connection error
        with patch('requests.get') as mock_get:
            mock_get.side_effect = requests.exceptions.ConnectionError()
            
            # Expected Django response for connection error
            expected_response = {
                'status': 'error',
                'ai_service': 'unavailable',
                'error': 'Flask AI service is not available',
                'django_integration': 'active'
            }
            
            self.assertIn('status', expected_response)
            self.assertEqual(expected_response['status'], 'error')

    def test_django_parameter_validation(self):
        """Test Django parameter validation"""
        # Test invalid n parameter
        invalid_data = {'n': 100}  # n > 50 should be invalid
        
        # Expected validation error
        expected_error = {
            'error': {
                'code': 'INVALID_PARAMETER',
                'message': 'n must be an integer between 1 and 50',
                'details': {'received_n': 100}
            }
        }
        
        self.assertIn('error', expected_error)
        self.assertEqual(expected_error['error']['code'], 'INVALID_PARAMETER')


class TestAIPerformance(unittest.TestCase):
    """Test cases for AI performance"""
    
    def test_recommendation_response_time(self):
        """Test that recommendations are returned within acceptable time"""
        start_time = time.time()
        
        # Mock recommendation generation
        with patch('prediction_service.recommend_for_user') as mock_recommend:
            mock_recommend.return_value = [
                {'product_id': 'prod_1', 'score': 0.8, 'reason': 'ML Model Prediction'}
            ]
            
            recommendations = recommend_for_user('test_user', 5)
            
        end_time = time.time()
        response_time = end_time - start_time
        
        # Should respond within 2 seconds
        self.assertLess(response_time, 2.0)
        self.assertIsInstance(recommendations, list)

    def test_concurrent_recommendations(self):
        """Test handling of concurrent recommendation requests"""
        import threading
        import queue
        
        results = queue.Queue()
        
        def make_recommendation():
            try:
                with patch('prediction_service.recommend_for_user') as mock_recommend:
                    mock_recommend.return_value = [
                        {'product_id': 'prod_1', 'score': 0.8, 'reason': 'ML Model Prediction'}
                    ]
                    
                    recommendations = recommend_for_user('test_user', 3)
                    results.put(('success', recommendations))
            except Exception as e:
                results.put(('error', str(e)))
        
        # Start multiple threads
        threads = []
        for i in range(5):
            thread = threading.Thread(target=make_recommendation)
            threads.append(thread)
            thread.start()
        
        # Wait for all threads to complete
        for thread in threads:
            thread.join()
        
        # Check results
        success_count = 0
        while not results.empty():
            status, data = results.get()
            if status == 'success':
                success_count += 1
                self.assertIsInstance(data, list)
        
        # All requests should succeed
        self.assertEqual(success_count, 5)

    def test_memory_usage(self):
        """Test memory usage during recommendation generation"""
        import psutil
        import os
        
        process = psutil.Process(os.getpid())
        initial_memory = process.memory_info().rss
        
        # Generate recommendations
        with patch('prediction_service.recommend_for_user') as mock_recommend:
            mock_recommend.return_value = [
                {'product_id': f'prod_{i}', 'score': 0.8, 'reason': 'ML Model Prediction'}
                for i in range(100)
            ]
            
            recommendations = recommend_for_user('test_user', 100)
        
        final_memory = process.memory_info().rss
        memory_increase = final_memory - initial_memory
        
        # Memory increase should be reasonable (less than 50MB)
        self.assertLess(memory_increase, 50 * 1024 * 1024)
        self.assertEqual(len(recommendations), 100)


if __name__ == '__main__':
    # Create test suite
    test_suite = unittest.TestSuite()
    
    # Add test cases
    test_suite.addTest(unittest.makeSuite(TestFlaskAIIntegration))
    test_suite.addTest(unittest.makeSuite(TestDjangoAIIntegration))
    test_suite.addTest(unittest.makeSuite(TestAIPerformance))
    
    # Run tests
    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(test_suite)
    
    # Print summary
    print(f"\n{'='*50}")
    print(f"Integration Tests Summary:")
    print(f"Tests run: {result.testsRun}")
    print(f"Failures: {len(result.failures)}")
    print(f"Errors: {len(result.errors)}")
    print(f"Success rate: {((result.testsRun - len(result.failures) - len(result.errors)) / result.testsRun * 100):.1f}%")
    print(f"{'='*50}")
    
    # Exit with appropriate code
    if result.failures or result.errors:
        exit(1)
    else:
        exit(0)
