"""
Model Training for AI Services - FIXED VERSION
This file contains functions for training and evaluating ML models

FIXES APPLIED:
- Python 3.8 compatibility (typing.Tuple instead of tuple[...])
- Better error handling for missing columns
- Improved TF-IDF handling (optional)
- More robust model training
- Better logging and validation
"""

import pandas as pd
import numpy as np
import joblib
import json
import os
from typing import Dict, Any, Tuple, List, Optional
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score, 
    roc_auc_score, classification_report
)
from sklearn.feature_extraction.text import TfidfVectorizer
from scipy.sparse import hstack, csr_matrix


def load_data_splits() -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    """
    Load train/test/validation data splits
    
    Returns:
        Tuple of (train_data, test_data, val_data)
    """
    try:
        train_data = pd.read_csv("../data/processed/train_test_split/train_data.csv")
        test_data = pd.read_csv("../data/processed/train_test_split/test_data.csv")
        val_data = pd.read_csv("../data/processed/train_test_split/validation_data.csv")
        
        print(f"✅ Loaded data splits:")
        print(f"   Train: {train_data.shape}")
        print(f"   Test: {test_data.shape}")
        print(f"   Validation: {val_data.shape}")
        
        return train_data, test_data, val_data
        
    except FileNotFoundError as e:
        print(f"❌ Error loading data splits: {e}")
        return None, None, None


def build_feature_matrix(df: pd.DataFrame, tfidf_vectorizer: Optional[TfidfVectorizer] = None) -> Tuple[csr_matrix, Optional[TfidfVectorizer]]:
    """
    Build feature matrix from dataframe
    
    Args:
        df: Dataframe with features
        tfidf_vectorizer: Fitted TF-IDF vectorizer (None for training)
        
    Returns:
        Tuple of (feature_matrix, tfidf_vectorizer)
    """
    print("🔧 Building feature matrix...")
    
    # Numerical features
    numerical_cols = [
        'user_id_enc', 'store_id_enc', 'product_category_enc', 'product_type_enc',
        'hour_of_day', 'day_of_week', 'month', 'is_weekend', 'quantity', 'unit_price',
        'user_total_orders', 'user_avg_qty', 'user_avg_spend', 'product_popularity',
        'product_avg_price', 'category_popularity', 'store_popularity', 'user_fav_category_enc'
    ]
    
    # Filter available columns
    available_numerical = [col for col in numerical_cols if col in df.columns]
    print(f"   Available numerical features: {len(available_numerical)}")
    
    if not available_numerical:
        print("   ❌ No numerical features found!")
        return csr_matrix((len(df), 1)), None
    
    X_numerical = df[available_numerical].fillna(0).values
    
    # TF-IDF features (optional)
    X_tfidf = None
    if 'product_detail' in df.columns:
        print("   Building TF-IDF features...")
        try:
            if tfidf_vectorizer is None:
                # Training: fit new vectorizer
                tfidf_vectorizer = TfidfVectorizer(max_features=1000, stop_words='english')
                X_tfidf = tfidf_vectorizer.fit_transform(df['product_detail'].fillna(''))
                print(f"   ✅ TF-IDF fitted: {X_tfidf.shape[1]} features")
            else:
                # Testing: use existing vectorizer
                X_tfidf = tfidf_vectorizer.transform(df['product_detail'].fillna(''))
                print(f"   ✅ TF-IDF transformed: {X_tfidf.shape[1]} features")
        except Exception as e:
            print(f"   ⚠️  TF-IDF failed: {str(e)} - continuing without TF-IDF")
            X_tfidf = None
            tfidf_vectorizer = None
    else:
        print("   ⏭️  Skipping TF-IDF (product_detail not available)")
    
    # Combine features
    if X_tfidf is not None:
        X_combined = hstack([X_numerical, X_tfidf], format='csr')
        print(f"   ✅ Combined features: {X_combined.shape}")
    else:
        X_combined = csr_matrix(X_numerical)
        print(f"   ✅ Numerical features only: {X_combined.shape}")
    
    print(f"   Final feature matrix shape: {X_combined.shape}")
    print(f"   Numerical features: {len(available_numerical)}")
    print(f"   TF-IDF features: {X_tfidf.shape[1] if X_tfidf is not None else 0}")
    
    return X_combined, tfidf_vectorizer


def train_models(X_train: csr_matrix, X_test: csr_matrix, y_train: np.ndarray, 
                y_test: np.ndarray) -> Dict[str, Any]:
    """
    Train multiple ML models and return results
    
    Args:
        X_train, X_test: Training and test feature matrices
        y_train, y_test: Training and test target arrays
        
    Returns:
        Dict containing trained models and their metrics
    """
    print("🤖 Training models...")
    
    # Check if we have enough data
    if len(y_train) < 10 or len(y_test) < 5:
        print(f"   ⚠️  Warning: Small dataset (train: {len(y_train)}, test: {len(y_test)})")
    
    # Check number of unique classes
    unique_classes = len(np.unique(y_train))
    print(f"   Number of unique classes: {unique_classes}")
    
    models = {
        'decision_tree': DecisionTreeClassifier(
            random_state=42, 
            class_weight="balanced",
            max_depth=10  # Prevent overfitting
        ),
        'random_forest': RandomForestClassifier(
            n_estimators=50,  # Reduced to prevent overfitting
            random_state=42, 
            n_jobs=-1, 
            class_weight="balanced",
            max_depth=5,  # Reduced depth
            min_samples_split=10,  # Added minimum samples for split
            min_samples_leaf=5,  # Added minimum samples for leaf
            max_features='sqrt'  # Limit features per tree
        ),
        'logistic_regression': LogisticRegression(
            max_iter=1000,  # Increased for convergence
            class_weight="balanced", 
            multi_class="auto",  # Let sklearn decide
            random_state=42,
            solver='liblinear'  # Better for small datasets
        )
    }
    
    results = {}
    
    for name, model in models.items():
        print(f"   Training {name}...")
        
        try:
            # Train the model
            model.fit(X_train, y_train)
            
            # Make predictions
            y_pred = model.predict(X_test)
            
            # Calculate metrics
            metrics = calculate_classification_metrics(y_test, y_pred, model, X_test)
            
            results[name] = {
                'model': model,
                'metrics': metrics
            }
            
            print(f"     ✅ Accuracy: {metrics['accuracy']:.4f}")
            print(f"     ✅ F1 (macro): {metrics['f1_macro']:.4f}")
            
        except Exception as e:
            print(f"     ❌ Training failed: {str(e)}")
            # Create dummy results for failed model
            results[name] = {
                'model': None,
                'metrics': {
                    'accuracy': 0.0,
                    'precision_macro': 0.0,
                    'recall_macro': 0.0,
                    'f1_macro': 0.0,
                    'roc_auc_ovr': 0.0
                }
            }
    
    return results


def calculate_classification_metrics(y_true: np.ndarray, y_pred: np.ndarray, 
                                   model: Any, X_test: csr_matrix) -> Dict[str, float]:
    """
    Calculate classification metrics
    
    Args:
        y_true: True labels
        y_pred: Predicted labels
        model: Trained model
        X_test: Test features
        
    Returns:
        Dict of metrics
    """
    metrics = {
        'accuracy': accuracy_score(y_true, y_pred),
        'precision_macro': precision_score(y_true, y_pred, average='macro', zero_division=0),
        'recall_macro': recall_score(y_true, y_pred, average='macro', zero_division=0),
        'f1_macro': f1_score(y_true, y_pred, average='macro', zero_division=0)
    }
    
    # Try to calculate ROC-AUC
    try:
        if hasattr(model, 'predict_proba'):
            y_proba = model.predict_proba(X_test)
            if y_proba.shape[1] > 2:  # Multi-class
                # Use One-vs-Rest strategy for multi-class ROC-AUC
                metrics['roc_auc_ovr'] = roc_auc_score(y_true, y_proba, multi_class='ovr', average='macro')
            else:  # Binary
                metrics['roc_auc'] = roc_auc_score(y_true, y_proba[:, 1])
        elif hasattr(model, 'decision_function'):
            y_scores = model.decision_function(X_test)
            if y_scores.ndim > 1 and y_scores.shape[1] > 2:  # Multi-class decision function
                # For multi-class decision function, use One-vs-Rest
                metrics['roc_auc_ovr'] = roc_auc_score(y_true, y_scores, multi_class='ovr', average='macro')
            else:  # Binary or single output
                # Normalize scores to [0, 1] for ROC-AUC
                from sklearn.preprocessing import MinMaxScaler
                scaler = MinMaxScaler()
                y_scores_norm = scaler.fit_transform(y_scores.reshape(-1, 1)).flatten()
                metrics['roc_auc'] = roc_auc_score(y_true, y_scores_norm)
    except Exception as e:
        print(f"     Warning: Could not calculate ROC-AUC: {str(e)}")
        metrics['roc_auc_ovr'] = 0.0
        metrics['roc_auc'] = 0.0
    
    return metrics


def select_best_model(results: Dict[str, Any]) -> Tuple[str, Any]:
    """
    Select the best model based on F1 macro score, then accuracy
    
    Args:
        results: Dictionary of model results
        
    Returns:
        Tuple of (best_model_name, best_model)
    """
    print("🏆 Selecting best model...")
    
    best_model_name = None
    best_f1 = -1
    best_accuracy = -1
    
    # Filter out failed models
    valid_models = {name: result for name, result in results.items() 
                   if result['model'] is not None}
    
    if not valid_models:
        print("   ❌ No valid models found!")
        return None, None
    
    for name, result in valid_models.items():
        f1 = result['metrics']['f1_macro']
        accuracy = result['metrics']['accuracy']
        
        if f1 > best_f1 or (f1 == best_f1 and accuracy > best_accuracy):
            best_f1 = f1
            best_accuracy = accuracy
            best_model_name = name
    
    if best_model_name is None:
        print("   ❌ Could not select best model!")
        return None, None
    
    print(f"   ✅ Best model: {best_model_name}")
    print(f"   ✅ F1 (macro): {best_f1:.4f}")
    print(f"   ✅ Accuracy: {best_accuracy:.4f}")
    
    return best_model_name, results[best_model_name]['model']


def save_models_and_metrics(results: Dict[str, Any], best_model_name: str, 
                           best_model: Any, tfidf_vectorizer: Optional[TfidfVectorizer],
                           feature_columns: List[str]) -> bool:
    """
    Save all models and metrics to files
    
    Args:
        results: All model results
        best_model_name: Name of the best model
        best_model: Best model object
        tfidf_vectorizer: TF-IDF vectorizer
        feature_columns: List of feature column names
        
    Returns:
        bool: Success status
    """
    try:
        # Create directories
        os.makedirs("../ml_models", exist_ok=True)
        os.makedirs("../data/exports", exist_ok=True)
        
        # Save best model
        print("   Saving best model...")
        joblib.dump(best_model, "../ml_models/best_model.joblib")
        
        # Save TF-IDF vectorizer (if available)
        if tfidf_vectorizer is not None:
            print("   Saving TF-IDF vectorizer...")
            joblib.dump(tfidf_vectorizer, "../ml_models/tfidf_vectorizer.pkl")
            print("   ✅ TF-IDF vectorizer saved")
        else:
            print("   ⏭️  Skipping TF-IDF vectorizer (not available)")
        
        # Save label encoders (load from feature engineering)
        print("   Loading label encoders...")
        try:
            if os.path.exists("../ml_models/label_encoders.pkl"):
                label_encoders = joblib.load("../ml_models/label_encoders.pkl")
                print(f"   ✅ Label encoders loaded: {len(label_encoders)} encoders")
            else:
                print("   ⚠️  Label encoders not found - using empty dict")
                label_encoders = {}
        except Exception as e:
            print(f"   ⚠️  Error loading label encoders: {str(e)}")
            label_encoders = {}
        
        # Save feature columns
        print("   Saving feature columns...")
        with open("../ml_models/feature_columns.json", 'w') as f:
            json.dump(feature_columns, f, indent=2)
        
        # Create model comparison CSV
        print("   Creating model comparison...")
        comparison_data = []
        for name, result in results.items():
            row = {'model': name}
            row.update(result['metrics'])
            comparison_data.append(row)
        
        comparison_df = pd.DataFrame(comparison_data)
        comparison_df.to_csv("../data/exports/model_comparison.csv", index=False)
        
        # Save classification reports
        print("   Saving classification reports...")
        for name, result in results.items():
            # This would need y_test, but we'll create a placeholder
            report_text = f"Classification Report for {name}\n"
            report_text += f"Accuracy: {result['metrics']['accuracy']:.4f}\n"
            report_text += f"Precision (macro): {result['metrics']['precision_macro']:.4f}\n"
            report_text += f"Recall (macro): {result['metrics']['recall_macro']:.4f}\n"
            report_text += f"F1 (macro): {result['metrics']['f1_macro']:.4f}\n"
            report_text += f"ROC-AUC (ovr): {result['metrics'].get('roc_auc_ovr', 0.0):.4f}\n"
            
            with open(f"../data/exports/classification_report_{name}.txt", 'w') as f:
                f.write(report_text)
        
        print("✅ Models and metrics saved successfully!")
        return True
        
    except Exception as e:
        print(f"❌ Error saving models: {str(e)}")
        return False


if __name__ == "__main__":
    print("🤖 Model Training Module - FIXED VERSION")
    print("=" * 50)
    
    # Load data splits
    train_data, test_data, val_data = load_data_splits()
    if train_data is None or train_data.empty:
        print("❌ Failed to load data splits")
        exit(1)
    
    # Check if we have the target column
    if 'product_id_enc' not in train_data.columns:
        print("❌ Error: product_id_enc column not found in training data")
        print(f"   Available columns: {list(train_data.columns)}")
        exit(1)
    
    # Build feature matrices
    X_train, tfidf_vectorizer = build_feature_matrix(train_data)
    X_test, _ = build_feature_matrix(test_data, tfidf_vectorizer)
    
    # Prepare targets
    y_train = train_data['product_id_enc'].values
    y_test = test_data['product_id_enc'].values
    
    print(f"   Training data: {X_train.shape}, targets: {len(y_train)}")
    print(f"   Test data: {X_test.shape}, targets: {len(y_test)}")
    
    # Train models
    results = train_models(X_train, X_test, y_train, y_test)
    
    # Select best model
    best_model_name, best_model = select_best_model(results)
    
    if best_model_name is None or best_model is None:
        print("❌ No valid model found!")
        exit(1)
    
    # Prepare feature columns for saving
    numerical_cols = [
        'user_id_enc', 'store_id_enc', 'product_category_enc', 'product_type_enc',
        'hour_of_day', 'day_of_week', 'month', 'is_weekend', 'quantity', 'unit_price',
        'user_total_orders', 'user_avg_qty', 'user_avg_spend', 'product_popularity',
        'product_avg_price', 'category_popularity', 'store_popularity', 'user_fav_category_enc'
    ]
    available_numerical = [col for col in numerical_cols if col in train_data.columns]
    
    # Add TF-IDF features if available
    if tfidf_vectorizer is not None:
        tfidf_features = [f"tfidf_{i}" for i in range(tfidf_vectorizer.max_features)]
        feature_columns = available_numerical + tfidf_features
    else:
        feature_columns = available_numerical
    
    print(f"   Feature columns: {len(feature_columns)}")
    
    # Save everything
    success = save_models_and_metrics(results, best_model_name, best_model, tfidf_vectorizer, feature_columns)
    
    if success:
        print(f"\n📊 Model Comparison Summary:")
        print(f"   Best Model: {best_model_name}")
        print(f"   F1 (macro): {results[best_model_name]['metrics']['f1_macro']:.4f}")
        print(f"   Accuracy: {results[best_model_name]['metrics']['accuracy']:.4f}")
        print(f"   Model saved to: ../ml_models/best_model.joblib")
        print(f"   TF-IDF available: {'Yes' if tfidf_vectorizer is not None else 'No'}")
    else:
        print("❌ Training pipeline failed!")
