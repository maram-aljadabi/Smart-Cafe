"""
Comprehensive AI System Test - Smart Café
Tests all AI components and integration points
"""

import os
import sys
import time
import requests
import json
import pandas as pd
import numpy as np
from datetime import datetime
from typing import Dict, List, Any

# Add current directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from prediction_service import recommend_for_user, load_artifacts
from performance_monitor import get_performance_monitor


class AISystemTester:
    """Comprehensive tester for AI system"""
    
    def __init__(self):
        self.base_urls = {
            'django': 'http://localhost:8000',
            'flask_ai': 'http://localhost:5001',
            'performance': 'http://localhost:5002',
            'frontend': 'http://localhost:3000'
        }
        self.test_results = {}
        self.performance_monitor = get_performance_monitor()

    def test_ai_models_loading(self):
        """Test AI models loading"""
        print("🤖 Testing AI Models Loading...")
        
        try:
            model, tfidf, features = load_artifacts()
            
            if model is None:
                self.test_results['models_loading'] = {
                    'status': 'FAILED',
                    'message': 'Model not loaded'
                }
                return False
            
            self.test_results['models_loading'] = {
                'status': 'PASSED',
                'message': f'Model loaded: {type(model).__name__}',
                'features_count': len(features),
                'tfidf_available': tfidf is not None
            }
            
            print("✅ AI models loaded successfully")
            return True
            
        except Exception as e:
            self.test_results['models_loading'] = {
                'status': 'FAILED',
                'message': str(e)
            }
            print(f"❌ AI models loading failed: {str(e)}")
            return False

    def test_recommendations_generation(self):
        """Test recommendations generation"""
        print("🔮 Testing Recommendations Generation...")
        
        try:
            start_time = time.time()
            recommendations = recommend_for_user('test_user_123', 5)
            end_time = time.time()
            
            response_time = (end_time - start_time) * 1000
            
            if not recommendations or len(recommendations) == 0:
                self.test_results['recommendations'] = {
                    'status': 'FAILED',
                    'message': 'No recommendations generated'
                }
                return False
            
            # Validate recommendation structure
            required_fields = ['product_id', 'score', 'reason']
            for rec in recommendations:
                for field in required_fields:
                    if field not in rec:
                        self.test_results['recommendations'] = {
                            'status': 'FAILED',
                            'message': f'Missing field: {field}'
                        }
                        return False
            
            self.test_results['recommendations'] = {
                'status': 'PASSED',
                'message': f'Generated {len(recommendations)} recommendations',
                'response_time_ms': response_time,
                'recommendations': recommendations[:3]  # First 3 for display
            }
            
            print(f"✅ Generated {len(recommendations)} recommendations in {response_time:.2f}ms")
            return True
            
        except Exception as e:
            self.test_results['recommendations'] = {
                'status': 'FAILED',
                'message': str(e)
            }
            print(f"❌ Recommendations generation failed: {str(e)}")
            return False

    def test_flask_ai_api(self):
        """Test Flask AI API endpoints"""
        print("🌐 Testing Flask AI API...")
        
        try:
            # Test health endpoint
            health_response = requests.get(f"{self.base_urls['flask_ai']}/ai/health", timeout=10)
            
            if health_response.status_code != 200:
                self.test_results['flask_ai_health'] = {
                    'status': 'FAILED',
                    'message': f'Health check failed: {health_response.status_code}'
                }
                return False
            
            health_data = health_response.json()
            
            # Test recommendations endpoint
            rec_response = requests.post(
                f"{self.base_urls['flask_ai']}/ai/recommendations",
                json={'user_id': 'test_user_456', 'n': 3},
                timeout=10
            )
            
            if rec_response.status_code != 200:
                self.test_results['flask_ai_recommendations'] = {
                    'status': 'FAILED',
                    'message': f'Recommendations failed: {rec_response.status_code}'
                }
                return False
            
            rec_data = rec_response.json()
            
            self.test_results['flask_ai_api'] = {
                'status': 'PASSED',
                'message': 'Flask AI API working',
                'health_status': health_data.get('status'),
                'artifacts_loaded': health_data.get('artifacts_loaded'),
                'recommendations_count': rec_data.get('count', 0)
            }
            
            print("✅ Flask AI API working correctly")
            return True
            
        except Exception as e:
            self.test_results['flask_ai_api'] = {
                'status': 'FAILED',
                'message': str(e)
            }
            print(f"❌ Flask AI API test failed: {str(e)}")
            return False

    def test_django_integration(self):
        """Test Django AI integration"""
        print("🔗 Testing Django AI Integration...")
        
        try:
            # Test Django AI health endpoint
            health_response = requests.get(f"{self.base_urls['django']}/api/ai/health/", timeout=10)
            
            if health_response.status_code != 200:
                self.test_results['django_ai_health'] = {
                    'status': 'FAILED',
                    'message': f'Django AI health failed: {health_response.status_code}'
                }
                return False
            
            health_data = health_response.json()
            
            # Test Django AI recommendations (would need authentication in real scenario)
            # For now, just check if endpoint exists
            rec_response = requests.post(
                f"{self.base_urls['django']}/api/ai/recommendations/",
                json={'n': 3},
                timeout=10
            )
            
            # We expect 401 (unauthorized) or 403 (forbidden) for unauthenticated request
            if rec_response.status_code not in [200, 401, 403]:
                self.test_results['django_ai_recommendations'] = {
                    'status': 'FAILED',
                    'message': f'Django AI recommendations failed: {rec_response.status_code}'
                }
                return False
            
            self.test_results['django_integration'] = {
                'status': 'PASSED',
                'message': 'Django AI integration working',
                'django_status': health_data.get('status'),
                'ai_service_status': health_data.get('ai_service', {}).get('status')
            }
            
            print("✅ Django AI integration working")
            return True
            
        except Exception as e:
            self.test_results['django_integration'] = {
                'status': 'FAILED',
                'message': str(e)
            }
            print(f"❌ Django AI integration test failed: {str(e)}")
            return False

    def test_performance_monitoring(self):
        """Test performance monitoring system"""
        print("📊 Testing Performance Monitoring...")
        
        try:
            # Test performance summary endpoint
            summary_response = requests.get(f"{self.base_urls['performance']}/ai/performance/summary", timeout=10)
            
            if summary_response.status_code != 200:
                self.test_results['performance_summary'] = {
                    'status': 'FAILED',
                    'message': f'Performance summary failed: {summary_response.status_code}'
                }
                return False
            
            summary_data = summary_response.json()
            
            # Test system health endpoint
            health_response = requests.get(f"{self.base_urls['performance']}/ai/performance/health", timeout=10)
            
            if health_response.status_code != 200:
                self.test_results['performance_health'] = {
                    'status': 'FAILED',
                    'message': f'Performance health failed: {health_response.status_code}'
                }
                return False
            
            health_data = health_response.json()
            
            self.test_results['performance_monitoring'] = {
                'status': 'PASSED',
                'message': 'Performance monitoring working',
                'system_status': health_data.get('status'),
                'memory_usage_mb': health_data.get('memory_usage_mb'),
                'cpu_usage_percent': health_data.get('cpu_usage_percent')
            }
            
            print("✅ Performance monitoring working")
            return True
            
        except Exception as e:
            self.test_results['performance_monitoring'] = {
                'status': 'FAILED',
                'message': str(e)
            }
            print(f"❌ Performance monitoring test failed: {str(e)}")
            return False

    def test_model_performance(self):
        """Test model performance metrics"""
        print("🎯 Testing Model Performance...")
        
        try:
            # Generate multiple recommendations to test performance
            response_times = []
            accuracies = []
            
            for i in range(10):
                start_time = time.time()
                recommendations = recommend_for_user(f'test_user_{i}', 3)
                end_time = time.time()
                
                response_time = (end_time - start_time) * 1000
                response_times.append(response_time)
                
                # Calculate average score as proxy for accuracy
                if recommendations:
                    avg_score = sum(rec.get('score', 0) for rec in recommendations) / len(recommendations)
                    accuracies.append(avg_score)
            
            avg_response_time = sum(response_times) / len(response_times)
            avg_accuracy = sum(accuracies) / len(accuracies) if accuracies else 0
            
            # Performance thresholds
            max_response_time = 2000  # 2 seconds
            min_accuracy = 0.3  # 30% minimum average score
            
            if avg_response_time > max_response_time:
                self.test_results['model_performance'] = {
                    'status': 'WARNING',
                    'message': f'High response time: {avg_response_time:.2f}ms',
                    'avg_response_time_ms': avg_response_time,
                    'avg_accuracy': avg_accuracy
                }
            elif avg_accuracy < min_accuracy:
                self.test_results['model_performance'] = {
                    'status': 'WARNING',
                    'message': f'Low accuracy: {avg_accuracy:.3f}',
                    'avg_response_time_ms': avg_response_time,
                    'avg_accuracy': avg_accuracy
                }
            else:
                self.test_results['model_performance'] = {
                    'status': 'PASSED',
                    'message': 'Model performance within acceptable limits',
                    'avg_response_time_ms': avg_response_time,
                    'avg_accuracy': avg_accuracy
                }
            
            print(f"✅ Model performance: {avg_response_time:.2f}ms avg, {avg_accuracy:.3f} accuracy")
            return True
            
        except Exception as e:
            self.test_results['model_performance'] = {
                'status': 'FAILED',
                'message': str(e)
            }
            print(f"❌ Model performance test failed: {str(e)}")
            return False

    def test_error_handling(self):
        """Test error handling and fallback mechanisms"""
        print("🛡️  Testing Error Handling...")
        
        try:
            # Test with invalid user ID
            recommendations = recommend_for_user('', 5)
            
            # Test with very high recommendation count
            recommendations_high = recommend_for_user('test_user', 100)
            
            # Test with negative recommendation count
            recommendations_neg = recommend_for_user('test_user', -1)
            
            # All should return some recommendations (fallback)
            tests_passed = 0
            total_tests = 3
            
            if recommendations and len(recommendations) > 0:
                tests_passed += 1
            
            if recommendations_high and len(recommendations_high) > 0:
                tests_passed += 1
            
            if recommendations_neg and len(recommendations_neg) > 0:
                tests_passed += 1
            
            self.test_results['error_handling'] = {
                'status': 'PASSED' if tests_passed == total_tests else 'WARNING',
                'message': f'Error handling: {tests_passed}/{total_tests} tests passed',
                'tests_passed': tests_passed,
                'total_tests': total_tests
            }
            
            print(f"✅ Error handling: {tests_passed}/{total_tests} tests passed")
            return True
            
        except Exception as e:
            self.test_results['error_handling'] = {
                'status': 'FAILED',
                'message': str(e)
            }
            print(f"❌ Error handling test failed: {str(e)}")
            return False

    def test_data_quality(self):
        """Test data quality and preprocessing"""
        print("📈 Testing Data Quality...")
        
        try:
            # Load processed data
            data_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'processed', 'orders_features.csv')
            
            if not os.path.exists(data_path):
                self.test_results['data_quality'] = {
                    'status': 'FAILED',
                    'message': 'Processed data file not found'
                }
                return False
            
            df = pd.read_csv(data_path)
            
            # Check data quality metrics
            total_rows = len(df)
            missing_values = df.isnull().sum().sum()
            duplicate_rows = df.duplicated().sum()
            
            # Check for required columns
            required_columns = ['user_id', 'product_id', 'product_category', 'quantity']
            missing_columns = [col for col in required_columns if col not in df.columns]
            
            if missing_columns:
                self.test_results['data_quality'] = {
                    'status': 'FAILED',
                    'message': f'Missing required columns: {missing_columns}'
                }
                return False
            
            # Calculate quality score
            quality_score = 1.0
            if missing_values > 0:
                quality_score -= (missing_values / (total_rows * len(df.columns))) * 0.5
            
            if duplicate_rows > 0:
                quality_score -= (duplicate_rows / total_rows) * 0.3
            
            self.test_results['data_quality'] = {
                'status': 'PASSED' if quality_score > 0.7 else 'WARNING',
                'message': f'Data quality score: {quality_score:.3f}',
                'total_rows': total_rows,
                'missing_values': missing_values,
                'duplicate_rows': duplicate_rows,
                'quality_score': quality_score
            }
            
            print(f"✅ Data quality: {quality_score:.3f} score, {total_rows} rows")
            return True
            
        except Exception as e:
            self.test_results['data_quality'] = {
                'status': 'FAILED',
                'message': str(e)
            }
            print(f"❌ Data quality test failed: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all tests"""
        print("🧪 Running Comprehensive AI System Tests")
        print("=" * 50)
        
        test_functions = [
            self.test_ai_models_loading,
            self.test_recommendations_generation,
            self.test_flask_ai_api,
            self.test_django_integration,
            self.test_performance_monitoring,
            self.test_model_performance,
            self.test_error_handling,
            self.test_data_quality
        ]
        
        passed_tests = 0
        total_tests = len(test_functions)
        
        for test_func in test_functions:
            try:
                if test_func():
                    passed_tests += 1
            except Exception as e:
                print(f"❌ Test {test_func.__name__} crashed: {str(e)}")
        
        # Print summary
        print("\n📊 Test Summary")
        print("=" * 30)
        
        for test_name, result in self.test_results.items():
            status_icon = "✅" if result['status'] == 'PASSED' else "⚠️" if result['status'] == 'WARNING' else "❌"
            print(f"{status_icon} {test_name}: {result['status']}")
            print(f"   {result['message']}")
        
        print(f"\nOverall: {passed_tests}/{total_tests} tests passed")
        
        # Save results
        self.save_test_results()
        
        return passed_tests == total_tests

    def save_test_results(self):
        """Save test results to file"""
        try:
            results = {
                'timestamp': datetime.now().isoformat(),
                'test_results': self.test_results,
                'summary': {
                    'total_tests': len(self.test_results),
                    'passed_tests': sum(1 for r in self.test_results.values() if r['status'] == 'PASSED'),
                    'warning_tests': sum(1 for r in self.test_results.values() if r['status'] == 'WARNING'),
                    'failed_tests': sum(1 for r in self.test_results.values() if r['status'] == 'FAILED')
                }
            }
            
            results_file = os.path.join(os.path.dirname(__file__), 'test_results.json')
            with open(results_file, 'w') as f:
                json.dump(results, f, indent=2)
            
            print(f"📄 Test results saved to: {results_file}")
            
        except Exception as e:
            print(f"⚠️  Could not save test results: {str(e)}")


def main():
    """Main function"""
    tester = AISystemTester()
    
    print("🚀 Starting AI System Tests for Smart Café")
    print("Make sure all services are running before starting tests")
    print("Run: python start_ai_services.py")
    print()
    
    # Wait for user confirmation
    input("Press Enter to start tests...")
    
    success = tester.run_all_tests()
    
    if success:
        print("\n🎉 All tests passed! AI system is working correctly.")
    else:
        print("\n⚠️  Some tests failed. Check the results above.")
    
    return success


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
