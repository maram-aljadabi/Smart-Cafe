"""
Feature Engineering for AI Services - FIXED VERSION
This file contains functions for creating and transforming features for ML models

FIXES APPLIED:
- Made product_detail optional with graceful handling
- Fixed stratified split with fallback to regular split
- Added label encoders saving
- Improved error handling and logging
- Python 3.8 compatibility
"""

import pandas as pd
import numpy as np
import joblib
import os
import json
from typing import Dict, Any, List, Tuple
from sklearn.preprocessing import LabelEncoder
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split
from scipy.sparse import hstack, csr_matrix


def load_clean_data(path: str) -> pd.DataFrame:
    """
    Load cleaned orders data from CSV file
    
    Args:
        path (str): Path to the cleaned data CSV file
        
    Returns:
        pd.DataFrame: Loaded cleaned data
    """
    try:
        df = pd.read_csv(path)
        print(f"✅ Successfully loaded cleaned data from: {path}")
        print(f"   Data shape: {df.shape}")
        return df
    except FileNotFoundError:
        print(f"❌ Error: File not found at {path}")
        return None
    except Exception as e:
        print(f"❌ Error loading data: {str(e)}")
        return None


def build_features(df: pd.DataFrame) -> Tuple[pd.DataFrame, Dict[str, LabelEncoder], TfidfVectorizer]:
    """
    Build features for machine learning models
    
    Args:
        df (pd.DataFrame): Cleaned orders data
        
    Returns:
        Tuple of (data_with_features, label_encoders, tfidf_vectorizer)
    """
    if df is None or df.empty:
        print("❌ Error: No data to process")
        return None, {}, None
    
    print("🔧 Building features...")
    
    # Create a copy to avoid modifying original data
    data = df.copy()
    
    # Handle missing values
    data = data.fillna({
        'user_id': 'Unknown',
        'product_id': 'Unknown',
        'store_id': 'Unknown',
        'product_category': 'Unknown',
        'product_type': 'Unknown',
        'quantity': 1,
        'unit_price': 0.0,
        'total_price': 0.0,
        'hour_of_day': 0
    })
    
    # Handle product_detail separately - make it optional
    if 'product_detail' in data.columns:
        data['product_detail'] = data['product_detail'].fillna('Unknown')
        print("   ✅ product_detail column found - will use TF-IDF")
        use_tfidf = True
    else:
        data['product_detail'] = 'Unknown'
        print("   ⚠️  product_detail column not found - skipping TF-IDF")
        use_tfidf = False
    
    # Convert transaction_date to datetime if it's not already
    if 'transaction_date' in data.columns:
        data['transaction_date'] = pd.to_datetime(data['transaction_date'], errors='coerce')
        
        # Extract temporal features
        data['day_of_week'] = data['transaction_date'].dt.dayofweek.fillna(0)
        data['month'] = data['transaction_date'].dt.month.fillna(1)
        data['is_weekend'] = (data['day_of_week'] >= 5).astype(int)
    else:
        data['day_of_week'] = 0
        data['month'] = 1
        data['is_weekend'] = 0
    
    # User features (groupby user_id)
    print("   Building user features...")
    user_features = data.groupby('user_id').agg({
        'product_id': 'count',  # user_total_orders
        'quantity': 'mean',     # user_avg_qty
        'total_price': 'mean',  # user_avg_spend
        'product_category': lambda x: x.mode().iloc[0] if len(x.mode()) > 0 else 'Unknown'  # user_fav_category
    }).rename(columns={
        'product_id': 'user_total_orders',
        'quantity': 'user_avg_qty',
        'total_price': 'user_avg_spend',
        'product_category': 'user_fav_category'
    })
    
    # Merge user features back
    data = data.merge(user_features, left_on='user_id', right_index=True, how='left')
    
    # Product features (groupby product_id)
    print("   Building product features...")
    product_features = data.groupby('product_id').agg({
        'user_id': 'count',     # product_popularity
        'unit_price': 'mean',   # product_avg_price
    }).rename(columns={
        'user_id': 'product_popularity',
        'unit_price': 'product_avg_price'
    })
    
    # Category popularity
    category_popularity = data.groupby('product_category').size().to_dict()
    data['category_popularity'] = data['product_category'].map(category_popularity).fillna(0)
    
    # Merge product features back
    data = data.merge(product_features, left_on='product_id', right_index=True, how='left')
    
    # Store features (groupby store_id)
    print("   Building store features...")
    store_features = data.groupby('store_id').size().to_frame('store_popularity')
    data = data.merge(store_features, left_on='store_id', right_index=True, how='left')
    
    # Fill missing values for new features
    data['user_total_orders'] = data['user_total_orders'].fillna(0)
    data['user_avg_qty'] = data['user_avg_qty'].fillna(1)
    data['user_avg_spend'] = data['user_avg_spend'].fillna(0)
    data['user_fav_category'] = data['user_fav_category'].fillna('Unknown')
    data['product_popularity'] = data['product_popularity'].fillna(0)
    data['product_avg_price'] = data['product_avg_price'].fillna(0)
    data['store_popularity'] = data['store_popularity'].fillna(0)
    data['category_popularity'] = data['category_popularity'].fillna(0)
    
    # Label encoding for categorical variables
    print("   Applying label encoding...")
    label_encoders = {}
    categorical_cols = ['user_id', 'product_id', 'store_id', 'product_category', 'product_type', 'user_fav_category']
    
    for col in categorical_cols:
        if col in data.columns:
            le = LabelEncoder()
            data[f'{col}_enc'] = le.fit_transform(data[col].astype(str))
            label_encoders[col] = le
    
    # TF-IDF for product_detail (only if available)
    tfidf_vectorizer = None
    if use_tfidf:
        print("   Building TF-IDF features...")
        try:
            tfidf_vectorizer = TfidfVectorizer(max_features=1000, stop_words='english')
            tfidf_matrix = tfidf_vectorizer.fit_transform(data['product_detail'].fillna(''))
            print(f"   ✅ TF-IDF features created: {tfidf_matrix.shape[1]} features")
        except Exception as e:
            print(f"   ⚠️  TF-IDF failed: {str(e)} - continuing without TF-IDF")
            tfidf_vectorizer = None
    else:
        print("   ⏭️  Skipping TF-IDF (product_detail not available)")
    
    print(f"✅ Feature engineering completed!")
    print(f"   Final data shape: {data.shape}")
    print(f"   New features added: {len([col for col in data.columns if col not in df.columns])}")
    print(f"   Label encoders: {len(label_encoders)}")
    print(f"   TF-IDF vectorizer: {'Yes' if tfidf_vectorizer is not None else 'No'}")
    
    return data, label_encoders, tfidf_vectorizer


def split_and_save(df_feat: pd.DataFrame, out_dir: str, label_encoders: Dict[str, LabelEncoder], 
                   tfidf_vectorizer: TfidfVectorizer) -> None:
    """
    Split data into train/test/validation and save to CSV files
    
    Args:
        df_feat (pd.DataFrame): Data with engineered features
        out_dir (str): Output directory
        label_encoders (Dict): Label encoders to save
        tfidf_vectorizer (TfidfVectorizer): TF-IDF vectorizer to save
    """
    if df_feat is None or df_feat.empty:
        print("❌ Error: No data to split")
        return
    
    print("✂️ Splitting data...")
    
    # Create output directory
    os.makedirs(out_dir, exist_ok=True)
    split_dir = os.path.join(out_dir, "train_test_split")
    os.makedirs(split_dir, exist_ok=True)
    
    # Check if stratified split is possible
    target_col = 'product_id_enc'
    if target_col not in df_feat.columns:
        print(f"❌ Error: Target column {target_col} not found")
        return
    
    # Check if all classes have at least 2 samples for stratified split
    class_counts = df_feat[target_col].value_counts()
    min_class_count = class_counts.min()
    
    if min_class_count < 2:
        print(f"   ⚠️  Stratified split not possible (min class count: {min_class_count})")
        print("   🔄 Using regular split instead...")
        use_stratify = False
    else:
        print(f"   ✅ Stratified split possible (min class count: {min_class_count})")
        use_stratify = True
    
    try:
        if use_stratify:
            # First split: 70% train, 30% temp
            train_data, temp_data = train_test_split(
                df_feat, test_size=0.3, random_state=42, stratify=df_feat[target_col]
            )
            
            # Second split: 15% test, 15% validation from temp
            test_data, val_data = train_test_split(
                temp_data, test_size=0.5, random_state=42, stratify=temp_data[target_col]
            )
        else:
            # Regular split without stratification
            train_data, temp_data = train_test_split(
                df_feat, test_size=0.3, random_state=42
            )
            
            test_data, val_data = train_test_split(
                temp_data, test_size=0.5, random_state=42
            )
        
        print(f"   ✅ Data split completed successfully")
        
    except Exception as e:
        print(f"   ❌ Split failed: {str(e)}")
        print("   🔄 Trying regular split...")
        
        # Fallback to regular split
        train_data, temp_data = train_test_split(
            df_feat, test_size=0.3, random_state=42
        )
        
        test_data, val_data = train_test_split(
            temp_data, test_size=0.5, random_state=42
        )
    
    # Save splits
    train_data.to_csv(os.path.join(split_dir, "train_data.csv"), index=False)
    test_data.to_csv(os.path.join(split_dir, "test_data.csv"), index=False)
    val_data.to_csv(os.path.join(split_dir, "validation_data.csv"), index=False)
    
    # Save full features
    df_feat.to_csv(os.path.join(out_dir, "orders_features.csv"), index=False)
    
    # Save label encoders
    if label_encoders:
        print("   💾 Saving label encoders...")
        os.makedirs("../ml_models", exist_ok=True)
        joblib.dump(label_encoders, "../ml_models/label_encoders.pkl")
        print("   ✅ Label encoders saved")
    
    # Save TF-IDF vectorizer
    if tfidf_vectorizer is not None:
        print("   💾 Saving TF-IDF vectorizer...")
        joblib.dump(tfidf_vectorizer, "../ml_models/tfidf_vectorizer.pkl")
        print("   ✅ TF-IDF vectorizer saved")
    
    print(f"✅ Data splits saved!")
    print(f"   Train: {len(train_data)} samples")
    print(f"   Test: {len(test_data)} samples")
    print(f"   Validation: {len(val_data)} samples")
    print(f"   Full features: {os.path.join(out_dir, 'orders_features.csv')}")
    print(f"   Stratified split: {'Yes' if use_stratify else 'No (fallback)'}")


if __name__ == "__main__":
    print("🔧 Feature Engineering Module - FIXED VERSION")
    print("=" * 50)
    
    # Load data
    df = load_clean_data("../data/processed/orders_cleaned.csv")
    if df is not None:
        # Build features
        df_features, label_encoders, tfidf_vectorizer = build_features(df)
        if df_features is not None:
            # Split and save
            split_and_save(df_features, "../data/processed", label_encoders, tfidf_vectorizer)
            
            print(f"\n📊 Final data shapes:")
            print(f"   Original: {df.shape}")
            print(f"   With features: {df_features.shape}")
            print(f"   New columns: {len(df_features.columns) - len(df.columns)}")
            print(f"   Label encoders saved: {len(label_encoders)}")
            print(f"   TF-IDF vectorizer saved: {'Yes' if tfidf_vectorizer is not None else 'No'}")
