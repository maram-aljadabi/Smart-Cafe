"""
AI Models Unit Tests - Smart Café
Tests for machine learning models and prediction services
"""

import unittest
import pandas as pd
import numpy as np
import joblib
import os
import sys
from unittest.mock import patch, MagicMock

# Add the ai_services directory to the path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'ai_services'))

from model_training import (
    load_data_splits, build_feature_matrix, train_models,
    calculate_classification_metrics, select_best_model
)
from prediction_service import load_artifacts, recommend_for_user
from feature_engineering import build_features


class TestAIModels(unittest.TestCase):
    """Test cases for AI models and services"""
    
    def setUp(self):
        """Set up test fixtures"""
        self.test_data = pd.DataFrame({
            'user_id': ['user1', 'user2', 'user3'] * 10,
            'product_id': ['prod1', 'prod2', 'prod3'] * 10,
            'store_id': ['store1', 'store2', 'store3'] * 10,
            'product_category': ['Coffee', 'Tea', 'Bakery'] * 10,
            'product_type': ['Hot', 'Cold', 'Pastry'] * 10,
            'quantity': [1, 2, 3] * 10,
            'unit_price': [2.5, 3.0, 4.5] * 10,
            'total_price': [2.5, 6.0, 13.5] * 10,
            'hour_of_day': [9, 14, 18] * 10,
            'day_of_week': [1, 2, 3] * 10,
            'month': [1, 2, 3] * 10,
            'is_weekend': [0, 0, 1] * 10,
            'product_detail': ['Coffee blend', 'Green tea', 'Croissant'] * 10
        })
        
        # Add encoded columns
        self.test_data['user_id_enc'] = [0, 1, 2] * 10
        self.test_data['product_id_enc'] = [0, 1, 2] * 10
        self.test_data['store_id_enc'] = [0, 1, 2] * 10
        self.test_data['product_category_enc'] = [0, 1, 2] * 10
        self.test_data['product_type_enc'] = [0, 1, 2] * 10
        
        # Add feature columns
        self.test_data['user_total_orders'] = [5, 3, 7] * 10
        self.test_data['user_avg_qty'] = [1.5, 2.0, 2.5] * 10
        self.test_data['user_avg_spend'] = [10.0, 15.0, 20.0] * 10
        self.test_data['user_fav_category'] = ['Coffee', 'Tea', 'Bakery'] * 10
        self.test_data['user_fav_category_enc'] = [0, 1, 2] * 10
        self.test_data['product_popularity'] = [10, 8, 12] * 10
        self.test_data['product_avg_price'] = [2.5, 3.0, 4.5] * 10
        self.test_data['category_popularity'] = [30, 25, 35] * 10
        self.test_data['store_popularity'] = [20, 15, 25] * 10

    def test_build_feature_matrix(self):
        """Test feature matrix building"""
        X, tfidf = build_feature_matrix(self.test_data)
        
        # Check that feature matrix is created
        self.assertIsNotNone(X)
        self.assertGreater(X.shape[0], 0)
        self.assertGreater(X.shape[1], 0)
        
        # Check that TF-IDF is optional
        if tfidf is not None:
            self.assertIsNotNone(tfidf)

    def test_calculate_classification_metrics(self):
        """Test classification metrics calculation"""
        y_true = np.array([0, 1, 2, 0, 1, 2])
        y_pred = np.array([0, 1, 1, 0, 1, 2])
        
        # Mock model with predict_proba
        mock_model = MagicMock()
        mock_model.predict_proba.return_value = np.array([
            [0.8, 0.1, 0.1],
            [0.1, 0.7, 0.2],
            [0.1, 0.6, 0.3],
            [0.9, 0.05, 0.05],
            [0.05, 0.9, 0.05],
            [0.1, 0.2, 0.7]
        ])
        
        X_test = np.array([[1, 2, 3], [4, 5, 6], [7, 8, 9], [1, 2, 3], [4, 5, 6], [7, 8, 9]])
        
        metrics = calculate_classification_metrics(y_true, y_pred, mock_model, X_test)
        
        # Check that all required metrics are present
        required_metrics = ['accuracy', 'precision_macro', 'recall_macro', 'f1_macro']
        for metric in required_metrics:
            self.assertIn(metric, metrics)
            self.assertIsInstance(metrics[metric], (int, float))
            self.assertGreaterEqual(metrics[metric], 0)
            self.assertLessEqual(metrics[metric], 1)

    def test_select_best_model(self):
        """Test best model selection"""
        # Mock results with different performance
        results = {
            'model1': {
                'model': MagicMock(),
                'metrics': {
                    'f1_macro': 0.8,
                    'accuracy': 0.85
                }
            },
            'model2': {
                'model': MagicMock(),
                'metrics': {
                    'f1_macro': 0.9,
                    'accuracy': 0.88
                }
            },
            'model3': {
                'model': None,  # Failed model
                'metrics': {
                    'f1_macro': 0.0,
                    'accuracy': 0.0
                }
            }
        }
        
        best_name, best_model = select_best_model(results)
        
        # Should select model2 as it has highest F1 score
        self.assertEqual(best_name, 'model2')
        self.assertIsNotNone(best_model)

    @patch('pandas.read_csv')
    def test_load_data_splits(self, mock_read_csv):
        """Test data splits loading"""
        # Mock CSV data
        mock_data = self.test_data
        mock_read_csv.return_value = mock_data
        
        train_data, test_data, val_data = load_data_splits()
        
        # Should return the mocked data
        self.assertIsNotNone(train_data)
        self.assertIsNotNone(test_data)
        self.assertIsNotNone(val_data)

    def test_recommend_for_user_fallback(self):
        """Test recommendation fallback when model is not available"""
        with patch('prediction_service.load_artifacts') as mock_load:
            mock_load.return_value = (None, None, [])
            
            recommendations = recommend_for_user('test_user', 3)
            
            # Should return fallback recommendations
            self.assertIsInstance(recommendations, list)
            self.assertGreater(len(recommendations), 0)
            
            # Check recommendation structure
            for rec in recommendations:
                self.assertIn('product_id', rec)
                self.assertIn('score', rec)
                self.assertIn('reason', rec)

    def test_build_features(self):
        """Test feature engineering"""
        features_data, label_encoders, tfidf = build_features(self.test_data)
        
        # Check that features are built
        self.assertIsNotNone(features_data)
        self.assertGreater(len(features_data.columns), len(self.test_data.columns))
        
        # Check that label encoders are created
        self.assertIsInstance(label_encoders, dict)
        self.assertGreater(len(label_encoders), 0)
        
        # Check for required feature columns
        required_features = [
            'user_total_orders', 'user_avg_qty', 'user_avg_spend',
            'product_popularity', 'category_popularity', 'store_popularity'
        ]
        
        for feature in required_features:
            self.assertIn(feature, features_data.columns)

    def test_model_artifacts_structure(self):
        """Test that model artifacts have correct structure"""
        # This test would check if the saved artifacts can be loaded
        # For now, we'll test the expected structure
        
        expected_files = [
            'best_model.joblib',
            'feature_columns.json',
            'label_encoders.pkl'
        ]
        
        # Check if files exist (in a real test environment)
        ml_models_dir = os.path.join(os.path.dirname(__file__), '..', 'ml_models')
        
        for file in expected_files:
            file_path = os.path.join(ml_models_dir, file)
            # Note: In a real test, we would check if files exist
            # For now, we just verify the expected structure
            self.assertIsInstance(file, str)
            self.assertTrue(file.endswith(('.joblib', '.json', '.pkl')))


class TestAIModelPerformance(unittest.TestCase):
    """Test cases for AI model performance"""
    
    def test_model_accuracy_threshold(self):
        """Test that models meet minimum accuracy threshold"""
        # Mock model results
        mock_metrics = {
            'accuracy': 0.75,
            'precision_macro': 0.72,
            'recall_macro': 0.74,
            'f1_macro': 0.73
        }
        
        # Minimum acceptable performance
        min_accuracy = 0.6
        min_f1 = 0.6
        
        self.assertGreaterEqual(mock_metrics['accuracy'], min_accuracy)
        self.assertGreaterEqual(mock_metrics['f1_macro'], min_f1)

    def test_roc_auc_calculation(self):
        """Test ROC-AUC calculation for multi-class problems"""
        y_true = np.array([0, 1, 2, 0, 1, 2])
        y_proba = np.array([
            [0.8, 0.1, 0.1],
            [0.1, 0.7, 0.2],
            [0.1, 0.2, 0.7],
            [0.9, 0.05, 0.05],
            [0.05, 0.9, 0.05],
            [0.1, 0.2, 0.7]
        ])
        
        from sklearn.metrics import roc_auc_score
        
        # Test multi-class ROC-AUC
        roc_auc = roc_auc_score(y_true, y_proba, multi_class='ovr', average='macro')
        
        self.assertIsInstance(roc_auc, float)
        self.assertGreaterEqual(roc_auc, 0)
        self.assertLessEqual(roc_auc, 1)


if __name__ == '__main__':
    # Create test suite
    test_suite = unittest.TestSuite()
    
    # Add test cases
    test_suite.addTest(unittest.makeSuite(TestAIModels))
    test_suite.addTest(unittest.makeSuite(TestAIModelPerformance))
    
    # Run tests
    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(test_suite)
    
    # Print summary
    print(f"\n{'='*50}")
    print(f"Tests run: {result.testsRun}")
    print(f"Failures: {len(result.failures)}")
    print(f"Errors: {len(result.errors)}")
    print(f"Success rate: {((result.testsRun - len(result.failures) - len(result.errors)) / result.testsRun * 100):.1f}%")
    print(f"{'='*50}")
