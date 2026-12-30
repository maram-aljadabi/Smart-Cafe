"""
Prediction Service for AI Services - FIXED VERSION
This file contains functions for making predictions using trained models

FIXES APPLIED:
- Python 3.8 compatibility (typing.Tuple instead of tuple[...])
- Better error handling and fallback recommendations
- Graceful handling of missing artifacts
- Improved robustness for production use
"""

import pandas as pd
import numpy as np
import joblib
import json
import os
import time
from typing import List, Dict, Any, Optional, Tuple
from scipy.sparse import csr_matrix, hstack
from sklearn.feature_extraction.text import TfidfVectorizer
from performance_monitor import monitor_performance, get_performance_monitor


def load_artifacts() -> Tuple[Any, Optional[TfidfVectorizer], List[str]]:
    """
    Load the best trained model, TF-IDF vectorizer, and feature columns
    
    Returns:
        Tuple of (best_model, tfidf_vectorizer, feature_columns)
    """
    try:
        # Load best model
        model_path = "../ml_models/best_model.joblib"
        if not os.path.exists(model_path):
            print(f"❌ Error: Best model not found at {model_path}")
            return None, None, []
        
        best_model = joblib.load(model_path)
        print(f"✅ Loaded best model from: {model_path}")
        
        # Load TF-IDF vectorizer (optional)
        tfidf_vectorizer = None
        tfidf_path = "../ml_models/tfidf_vectorizer.pkl"
        if os.path.exists(tfidf_path):
            try:
                tfidf_vectorizer = joblib.load(tfidf_path)
                print(f"✅ Loaded TF-IDF vectorizer from: {tfidf_path}")
            except Exception as e:
                print(f"⚠️  Warning: Could not load TF-IDF vectorizer: {str(e)}")
                tfidf_vectorizer = None
        else:
            print(f"⚠️  Warning: TF-IDF vectorizer not found at {tfidf_path} - continuing without it")
        
        # Load feature columns
        feature_columns = []
        feature_cols_path = "../ml_models/feature_columns.json"
        if os.path.exists(feature_cols_path):
            try:
                with open(feature_cols_path, 'r') as f:
                    feature_columns = json.load(f)
                print(f"✅ Loaded feature columns from: {feature_cols_path}")
            except Exception as e:
                print(f"⚠️  Warning: Could not load feature columns: {str(e)}")
                feature_columns = []
        else:
            print(f"⚠️  Warning: Feature columns not found at {feature_cols_path}")
        
        return best_model, tfidf_vectorizer, feature_columns
        
    except Exception as e:
        print(f"❌ Error loading artifacts: {str(e)}")
        return None, None, []


def build_feature_row(sample_dict: Dict[str, Any], tfidf_vectorizer: Optional[TfidfVectorizer] = None) -> csr_matrix:
    """
    Build a single feature row from sample dictionary
    
    Args:
        sample_dict: Dictionary with sample features
        tfidf_vectorizer: Optional TF-IDF vectorizer
        
    Returns:
        Sparse feature matrix for the sample
    """
    try:
        # Create DataFrame from sample
        sample_df = pd.DataFrame([sample_dict])
        
        # Fill missing values with defaults
        default_values = {
            'user_id': 'Unknown',
            'product_id': 'Unknown',
            'store_id': 'Unknown',
            'product_category': 'Unknown',
            'product_type': 'Unknown',
            'product_detail': 'Unknown',
            'quantity': 1,
            'unit_price': 0.0,
            'total_price': 0.0,
            'hour_of_day': 0,
            'day_of_week': 0,
            'month': 1,
            'is_weekend': 0,
            'user_total_orders': 0,
            'user_avg_qty': 1,
            'user_avg_spend': 0,
            'user_fav_category': 'Unknown',
            'product_popularity': 0,
            'product_avg_price': 0,
            'category_popularity': 0,
            'store_popularity': 0
        }
        
        sample_df = sample_df.fillna(default_values)
        
        # Apply simple label encoding for categorical variables
        categorical_cols = ['user_id', 'product_id', 'store_id', 'product_category', 'product_type', 'user_fav_category']
        
        for col in categorical_cols:
            if col in sample_df.columns:
                # Simple label encoding (in production, use fitted encoders)
                sample_df[f'{col}_enc'] = pd.Categorical(sample_df[col]).codes
        
        # Prepare numerical features
        numerical_cols = [
            'user_id_enc', 'store_id_enc', 'product_category_enc', 'product_type_enc',
            'hour_of_day', 'day_of_week', 'month', 'is_weekend', 'quantity', 'unit_price',
            'user_total_orders', 'user_avg_qty', 'user_avg_spend', 'product_popularity',
            'product_avg_price', 'category_popularity', 'store_popularity', 'user_fav_category_enc'
        ]
        
        # Filter available columns
        available_numerical = [col for col in numerical_cols if col in sample_df.columns]
        if not available_numerical:
            print("⚠️  Warning: No numerical features available")
            return csr_matrix((1, 1))
        
        X_numerical = sample_df[available_numerical].fillna(0).values
        
        # TF-IDF features (if available)
        if tfidf_vectorizer is not None and 'product_detail' in sample_df.columns:
            try:
                X_tfidf = tfidf_vectorizer.transform(sample_df['product_detail'].fillna(''))
                # Combine features
                X_combined = hstack([X_numerical, X_tfidf], format='csr')
                return X_combined
            except Exception as e:
                print(f"⚠️  Warning: TF-IDF failed: {str(e)} - using numerical features only")
        
        # Return numerical features only
        return csr_matrix(X_numerical)
        
    except Exception as e:
        print(f"❌ Error building feature row: {str(e)}")
        return csr_matrix((1, 1))


@monitor_performance('recommendation_service')
def recommend_for_user(user_id: str, n: int = 5) -> List[Dict[str, Any]]:
    """
    Generate product recommendations for a user
    
    Args:
        user_id: User identifier
        n: Number of recommendations to return
        
    Returns:
        List of recommendation dictionaries with product_id, product_name, score, and reason
    """
    try:
        # Load artifacts
        model, tfidf_vectorizer, feature_columns = load_artifacts()
        if model is None:
            print("⚠️  No model available - returning fallback recommendations")
            return get_fallback_recommendations(user_id, top_k)
        
        # Load features data for user context
        features_path = "../data/processed/orders_features.csv"
        if not os.path.exists(features_path):
            print(f"⚠️  Features data not found at {features_path} - returning fallback recommendations")
            return get_fallback_recommendations(user_id, top_k)
        
        try:
            features_df = pd.read_csv(features_path)
        except Exception as e:
            print(f"⚠️  Error loading features data: {str(e)} - returning fallback recommendations")
            return get_fallback_recommendations(user_id, top_k)
        
        # Get user's favorite categories from history
        # Convert user_id to int for comparison
        try:
            user_id_int = int(user_id)
            user_data = features_df[features_df['user_id'] == user_id_int]
        except ValueError:
            # If user_id is not a number, try string comparison
            user_data = features_df[features_df['user_id'].astype(str) == str(user_id)]
        if user_data.empty:
            print(f"⚠️  No data found for user {user_id} - returning fallback recommendations")
            return get_fallback_recommendations(user_id, n)
        
        # Get user's favorite category
        user_fav_category = user_data['user_fav_category'].iloc[0] if 'user_fav_category' in user_data.columns else 'Unknown'
        
        # Get popular products in user's favorite category
        if user_fav_category != 'Unknown':
            category_products = features_df[features_df['product_category'] == user_fav_category]
        else:
            category_products = features_df
        
        # Get top products by popularity
        if 'product_popularity' in category_products.columns:
            top_products = category_products.nlargest(n * 2, 'product_popularity')['product_id'].unique()[:n * 2]
        else:
            top_products = category_products['product_id'].unique()[:n * 2]
        
        if len(top_products) == 0:
            print("⚠️  No products found - returning fallback recommendations")
            return get_fallback_recommendations(user_id, n)
        
        # Create sample for each candidate product
        recommendations = []
        for product_id in top_products:
            try:
                # Get product info
                product_data = features_df[features_df['product_id'] == product_id].iloc[0]
                
                # Create sample dictionary
                sample_dict = {
                    'user_id': user_id,
                    'product_id': product_id,
                    'store_id': product_data.get('store_id', 'Unknown'),
                    'product_category': product_data.get('product_category', 'Unknown'),
                    'product_type': product_data.get('product_type', 'Unknown'),
                    'product_detail': product_data.get('product_detail', 'Unknown'),
                    'quantity': 1,
                    'unit_price': product_data.get('unit_price', 0.0),
                    'total_price': product_data.get('total_price', 0.0),
                    'hour_of_day': 12,  # Default to noon
                    'day_of_week': 1,   # Default to Monday
                    'month': 6,         # Default to June
                    'is_weekend': 0,
                    'user_total_orders': product_data.get('user_total_orders', 0),
                    'user_avg_qty': product_data.get('user_avg_qty', 1),
                    'user_avg_spend': product_data.get('user_avg_spend', 0),
                    'user_fav_category': user_fav_category,
                    'product_popularity': product_data.get('product_popularity', 0),
                    'product_avg_price': product_data.get('product_avg_price', 0),
                    'category_popularity': product_data.get('category_popularity', 0),
                    'store_popularity': product_data.get('store_popularity', 0)
                }
                
                # Build feature row
                feature_row = build_feature_row(sample_dict, tfidf_vectorizer)
                
                # Get prediction score
                score = 0.5  # Default fallback score
                try:
                    if hasattr(model, 'predict_proba'):
                        probabilities = model.predict_proba(feature_row)
                        score = np.max(probabilities)
                    elif hasattr(model, 'decision_function'):
                        scores = model.decision_function(feature_row)
                        score = np.max(scores)
                except Exception as e:
                    print(f"⚠️  Prediction failed for product {product_id}: {str(e)}")
                    score = 0.5
                
                # Get product name if available
                product_name = "Unknown"
                if 'product_detail' in product_data:
                    product_name = str(product_data['product_detail'])
                elif 'product_type' in product_data:
                    product_name = str(product_data['product_type'])
                
                recommendations.append({
                    'product_id': str(product_id),
                    'product_name': product_name,
                    'score': float(score),
                    'reason': 'ML Model Prediction'
                })
                
            except Exception as e:
                print(f"⚠️  Error processing product {product_id}: {str(e)}")
                continue
        
        # Sort by score and return top n
        recommendations.sort(key=lambda x: x['score'], reverse=True)
        result = recommendations[:n]
        
        if not result:
            print("⚠️  No valid recommendations generated - returning fallback")
            return get_fallback_recommendations(user_id, n)
        
        # Save recommendations to CSV
        save_recommendations_to_csv(result, user_id)
        
        print(f"✅ Generated {len(result)} recommendations for user {user_id}")
        return result
        
    except Exception as e:
        print(f"❌ Error generating recommendations: {str(e)}")
        return get_fallback_recommendations(user_id, n)


def get_fallback_recommendations(user_id: str, n: int = 5) -> List[Dict[str, Any]]:
    """
    Generate fallback recommendations when model is not available
    
    Args:
        user_id: User identifier
        n: Number of recommendations to return
        
    Returns:
        List of fallback recommendation dictionaries
    """
    print(f"🔄 Generating fallback recommendations for user {user_id}")
    
    # Try to get popular products from features data
    try:
        features_path = "../data/processed/orders_features.csv"
        if os.path.exists(features_path):
            features_df = pd.read_csv(features_path)
            
            # Get most popular products
            if 'product_popularity' in features_df.columns:
                popular_products = features_df.nlargest(n, 'product_popularity')
                recommendations = []
                
                for i, (_, row) in enumerate(popular_products.iterrows()):
                    product_name = "Unknown"
                    if 'product_detail' in row:
                        product_name = str(row['product_detail'])
                    elif 'product_type' in row:
                        product_name = str(row['product_type'])
                    
                    recommendations.append({
                        'product_id': str(row['product_id']),
                        'product_name': product_name,
                        'score': 0.8 - (i * 0.1),  # Decreasing scores
                        'reason': 'Popularity Fallback'
                    })
                
                # Save fallback recommendations
                save_recommendations_to_csv(recommendations, user_id)
                print(f"✅ Generated {len(recommendations)} fallback recommendations from data")
                return recommendations
    except Exception as e:
        print(f"⚠️  Error loading features data for fallback: {str(e)}")
    
    # Simple fallback: return some dummy product IDs
    fallback_products = [
        "PROD_001", "PROD_002", "PROD_003", "PROD_004", "PROD_005",
        "PROD_006", "PROD_007", "PROD_008", "PROD_009", "PROD_010"
    ]
    
    recommendations = []
    for i, product_id in enumerate(fallback_products[:n]):
        recommendations.append({
            'product_id': product_id,
            'product_name': f"Product {product_id}",
            'score': 0.5 - (i * 0.05),  # Decreasing scores
            'reason': 'Default Fallback'
        })
    
    # Save fallback recommendations
    save_recommendations_to_csv(recommendations, user_id)
    print(f"✅ Generated {len(recommendations)} fallback recommendations")
    return recommendations


def save_recommendations_to_csv(recommendations: List[Dict[str, Any]], user_id: str) -> None:
    """
    Save recommendations to CSV file
    
    Args:
        recommendations: List of recommendation dictionaries
        user_id: User identifier
    """
    try:
        # Create recommendations DataFrame
        rec_df = pd.DataFrame(recommendations)
        rec_df['user_id'] = user_id
        rec_df['timestamp'] = pd.Timestamp.now()
        
        # Reorder columns
        rec_df = rec_df[['user_id', 'product_id', 'product_name', 'score', 'reason', 'timestamp']]
        
        # Save to CSV
        output_path = "../data/exports/recommendations.csv"
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        
        # Append to existing file or create new one
        if os.path.exists(output_path):
            rec_df.to_csv(output_path, mode='a', header=False, index=False)
        else:
            rec_df.to_csv(output_path, index=False)
        
        print(f"💾 Recommendations saved to: {output_path}")
        
    except Exception as e:
        print(f"⚠️  Error saving recommendations: {str(e)}")


if __name__ == "__main__":
    print("🔮 Prediction Service Module - FIXED VERSION")
    print("=" * 50)
    print("This module provides recommendation services.")
    print("\nTo use this module:")
    print("1. Ensure you have trained models: ../ml_models/best_model.joblib")
    print("2. Ensure you have TF-IDF vectorizer: ../ml_models/tfidf_vectorizer.pkl (optional)")
    print("3. Ensure you have feature columns: ../ml_models/feature_columns.json")
    print("4. Import and use the functions:")
    print("   from prediction_service import recommend_for_user")
    print("   recommendations = recommend_for_user('USER_001', top_k=5)")
    print("\nNote: This module provides fallback recommendations if models are not available.")
    print("Use the functions programmatically or in API endpoints.")
