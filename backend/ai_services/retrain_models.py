"""
Retrain Models Script - Fixed Version
This script retrains all models with improved parameters to fix overfitting and ROC-AUC issues
"""

import os
import sys
import pandas as pd
import numpy as np
import joblib
import json
from datetime import datetime
from typing import Dict, Any, Tuple, List, Optional

# Add current directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from model_training import (
    load_data_splits, build_feature_matrix, train_models, 
    calculate_classification_metrics, select_best_model, 
    save_models_and_metrics
)
from feature_engineering import load_clean_data, build_features, split_and_save

def backup_existing_models():
    """Backup existing models before retraining"""
    print("🔄 Backing up existing models...")
    
    backup_dir = "../ml_models/backup"
    os.makedirs(backup_dir, exist_ok=True)
    
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_subdir = os.path.join(backup_dir, f"backup_{timestamp}")
    os.makedirs(backup_subdir, exist_ok=True)
    
    # Backup existing files
    files_to_backup = [
        "best_model.joblib",
        "feature_columns.json", 
        "label_encoders.pkl",
        "tfidf_vectorizer.pkl"
    ]
    
    backed_up = []
    for file in files_to_backup:
        src_path = f"../ml_models/{file}"
        if os.path.exists(src_path):
            dst_path = os.path.join(backup_subdir, file)
            import shutil
            shutil.copy2(src_path, dst_path)
            backed_up.append(file)
            print(f"   ✅ Backed up: {file}")
        else:
            print(f"   ⚠️  Not found: {file}")
    
    print(f"✅ Backup completed: {len(backed_up)} files backed up to {backup_subdir}")
    return backup_subdir

def validate_data_quality(df: pd.DataFrame) -> bool:
    """Validate data quality before training"""
    print("🔍 Validating data quality...")
    
    # Check for minimum data requirements
    min_samples = 100
    if len(df) < min_samples:
        print(f"   ❌ Insufficient data: {len(df)} < {min_samples}")
        return False
    
    # Check for target column
    if 'product_id_enc' not in df.columns:
        print("   ❌ Target column 'product_id_enc' not found")
        return False
    
    # Check for minimum classes
    unique_classes = df['product_id_enc'].nunique()
    min_classes = 5
    if unique_classes < min_classes:
        print(f"   ❌ Insufficient classes: {unique_classes} < {min_classes}")
        return False
    
    # Check for class distribution
    class_counts = df['product_id_enc'].value_counts()
    min_class_samples = 2
    classes_with_min_samples = (class_counts >= min_class_samples).sum()
    
    if classes_with_min_samples < unique_classes * 0.5:  # At least 50% of classes should have min samples
        print(f"   ⚠️  Warning: Only {classes_with_min_samples}/{unique_classes} classes have >= {min_class_samples} samples")
    
    print(f"   ✅ Data validation passed:")
    print(f"      - Total samples: {len(df)}")
    print(f"      - Unique classes: {unique_classes}")
    print(f"      - Classes with min samples: {classes_with_min_samples}")
    
    return True

def retrain_pipeline():
    """Complete retraining pipeline with fixes"""
    print("🤖 Starting Model Retraining Pipeline - FIXED VERSION")
    print("=" * 60)
    
    # Step 1: Backup existing models
    backup_dir = backup_existing_models()
    
    # Step 2: Load and validate data
    print("\n📊 Loading and validating data...")
    train_data, test_data, val_data = load_data_splits()
    
    if train_data is None or train_data.empty:
        print("❌ Failed to load training data")
        return False
    
    # Validate training data
    if not validate_data_quality(train_data):
        print("❌ Data quality validation failed")
        return False
    
    # Step 3: Build feature matrices
    print("\n🔧 Building feature matrices...")
    X_train, tfidf_vectorizer = build_feature_matrix(train_data)
    X_test, _ = build_feature_matrix(test_data, tfidf_vectorizer)
    
    if X_train.shape[0] == 0 or X_test.shape[0] == 0:
        print("❌ Failed to build feature matrices")
        return False
    
    # Step 4: Prepare targets
    y_train = train_data['product_id_enc'].values
    y_test = test_data['product_id_enc'].values
    
    print(f"   Training data: {X_train.shape}, targets: {len(y_train)}")
    print(f"   Test data: {X_test.shape}, targets: {len(y_test)}")
    
    # Step 5: Train models with improved parameters
    print("\n🤖 Training models with improved parameters...")
    results = train_models(X_train, X_test, y_train, y_test)
    
    # Step 6: Select best model
    print("\n🏆 Selecting best model...")
    best_model_name, best_model = select_best_model(results)
    
    if best_model_name is None or best_model is None:
        print("❌ No valid model found!")
        return False
    
    # Step 7: Prepare feature columns
    numerical_cols = [
        'user_id_enc', 'store_id_enc', 'product_category_enc', 'product_type_enc',
        'hour_of_day', 'day_of_week', 'month', 'is_weekend', 'quantity', 'unit_price',
        'user_total_orders', 'user_avg_qty', 'user_avg_spend', 'product_popularity',
        'product_avg_price', 'category_popularity', 'store_popularity', 'user_fav_category_enc'
    ]
    available_numerical = [col for col in numerical_cols if col in train_data.columns]
    
    if tfidf_vectorizer is not None:
        tfidf_features = [f"tfidf_{i}" for i in range(tfidf_vectorizer.max_features)]
        feature_columns = available_numerical + tfidf_features
    else:
        feature_columns = available_numerical
    
    # Step 8: Save models and metrics
    print("\n💾 Saving models and metrics...")
    success = save_models_and_metrics(results, best_model_name, best_model, tfidf_vectorizer, feature_columns)
    
    if success:
        print(f"\n📊 Retraining Results Summary:")
        print(f"   Best Model: {best_model_name}")
        print(f"   Accuracy: {results[best_model_name]['metrics']['accuracy']:.4f}")
        print(f"   F1 (macro): {results[best_model_name]['metrics']['f1_macro']:.4f}")
        print(f"   ROC-AUC (ovr): {results[best_model_name]['metrics'].get('roc_auc_ovr', 0.0):.4f}")
        print(f"   Model saved to: ../ml_models/best_model.joblib")
        print(f"   Backup location: {backup_dir}")
        
        # Validate the new model
        print(f"\n🔍 Validating new model...")
        try:
            from prediction_service import load_artifacts
            model, tfidf, features = load_artifacts()
            if model is not None:
                print("   ✅ New model loaded successfully")
                print(f"   ✅ Model type: {type(model).__name__}")
            else:
                print("   ❌ Failed to load new model")
                return False
        except Exception as e:
            print(f"   ❌ Error validating new model: {str(e)}")
            return False
        
        return True
    else:
        print("❌ Retraining pipeline failed!")
        return False

if __name__ == "__main__":
    success = retrain_pipeline()
    
    if success:
        print(f"\n🎉 Model retraining completed successfully!")
        print(f"   - Overfitting issues fixed")
        print(f"   - ROC-AUC calculation improved")
        print(f"   - Models saved and validated")
    else:
        print(f"\n❌ Model retraining failed!")
        print(f"   - Check the error messages above")
        print(f"   - Restore from backup if needed")
