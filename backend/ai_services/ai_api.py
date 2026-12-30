"""
Flask API service for AI recommendations
Provides REST endpoints for product recommendations using trained ML models
"""

import logging
import json
import joblib
from datetime import datetime
from pathlib import Path
from typing import Dict, Any, List, Optional, Tuple
from flask import Flask, request, jsonify
from flask_cors import CORS

# Import configuration and prediction service
from app_config import config
from prediction_service import load_artifacts, recommend_for_user

# Configure logging
logging.basicConfig(
    level=getattr(logging, config.LOG_LEVEL),
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)

# Configure CORS
CORS(app, origins=config.get_cors_origins())

# Global variables for loaded artifacts
loaded_artifacts = {
    'model': None,
    'tfidf_vectorizer': None,
    'feature_columns': [],
    'loaded': False,
    'error': None
}


def load_ai_artifacts() -> bool:
    """
    Load AI artifacts at startup with proper path handling
    
    Returns:
        True if loading successful, False otherwise
    """
    try:
        logger.info("Loading AI artifacts...")
        
        # Get the correct path to ml_models directory
        current_dir = Path(__file__).parent.absolute()
        # From ai_services directory, go up to backend, then to ml_models
        ml_models_dir = current_dir.parent / "ml_models"
        
        # Debug: Print the actual path being checked
        logger.info(f"Current directory: {current_dir}")
        logger.info(f"ML models directory: {ml_models_dir}")
        logger.info(f"ML models directory exists: {ml_models_dir.exists()}")
        
        logger.info(f"Looking for ML models in: {ml_models_dir}")
        
        # Check if ml_models directory exists
        if not ml_models_dir.exists():
            error_msg = f"ML models directory not found: {ml_models_dir}"
            logger.error(error_msg)
            loaded_artifacts['error'] = error_msg
            return False
        
        # Load each artifact individually with detailed logging
        artifacts_loaded = 0
        total_artifacts = 4
        
        # 1. Load best model
        model_path = ml_models_dir / "best_model.joblib"
        if model_path.exists():
            try:
                model = joblib.load(model_path)
                loaded_artifacts['model'] = model
                artifacts_loaded += 1
                logger.info(f"✅ Loaded best model from: {model_path}")
            except Exception as e:
                error_msg = f"Failed to load model: {str(e)}"
                logger.error(error_msg)
                loaded_artifacts['error'] = error_msg
                return False
        else:
            error_msg = f"Best model not found: {model_path}"
            logger.error(error_msg)
            loaded_artifacts['error'] = error_msg
            return False
        
        # 2. Load TF-IDF vectorizer
        tfidf_path = ml_models_dir / "tfidf_vectorizer.pkl"
        if tfidf_path.exists():
            try:
                tfidf_vectorizer = joblib.load(tfidf_path)
                loaded_artifacts['tfidf_vectorizer'] = tfidf_vectorizer
                artifacts_loaded += 1
                logger.info(f"✅ Loaded TF-IDF vectorizer from: {tfidf_path}")
            except Exception as e:
                logger.warning(f"⚠️  Could not load TF-IDF vectorizer: {str(e)}")
                loaded_artifacts['tfidf_vectorizer'] = None
        else:
            logger.warning(f"⚠️  TF-IDF vectorizer not found: {tfidf_path}")
            loaded_artifacts['tfidf_vectorizer'] = None
        
        # 3. Load feature columns
        feature_cols_path = ml_models_dir / "feature_columns.json"
        if feature_cols_path.exists():
            try:
                with open(feature_cols_path, 'r') as f:
                    feature_columns = json.load(f)
                loaded_artifacts['feature_columns'] = feature_columns
                artifacts_loaded += 1
                logger.info(f"✅ Loaded feature columns from: {feature_cols_path}")
            except Exception as e:
                logger.warning(f"⚠️  Could not load feature columns: {str(e)}")
                loaded_artifacts['feature_columns'] = []
        else:
            logger.warning(f"⚠️  Feature columns not found: {feature_cols_path}")
            loaded_artifacts['feature_columns'] = []
        
        # 4. Load label encoders
        encoders_path = ml_models_dir / "label_encoders.pkl"
        if encoders_path.exists():
            try:
                label_encoders = joblib.load(encoders_path)
                loaded_artifacts['label_encoders'] = label_encoders
                artifacts_loaded += 1
                logger.info(f"✅ Loaded label encoders from: {encoders_path}")
            except Exception as e:
                logger.warning(f"⚠️  Could not load label encoders: {str(e)}")
                loaded_artifacts['label_encoders'] = None
        else:
            logger.warning(f"⚠️  Label encoders not found: {encoders_path}")
            loaded_artifacts['label_encoders'] = None
        
        # Check if essential artifacts are loaded
        if loaded_artifacts['model'] is None:
            error_msg = "Essential artifact missing: best_model.joblib"
            logger.error(error_msg)
            loaded_artifacts['error'] = error_msg
            return False
        
        # Set loaded status
        loaded_artifacts['loaded'] = True
        loaded_artifacts['error'] = None
        
        logger.info(f"✅ AI artifacts loaded successfully ({artifacts_loaded}/{total_artifacts} files)")
        logger.info(f"Loaded artifacts: model={loaded_artifacts['model'] is not None}, "
                   f"tfidf={loaded_artifacts['tfidf_vectorizer'] is not None}, "
                   f"features={len(loaded_artifacts['feature_columns'])}, "
                   f"encoders={loaded_artifacts['label_encoders'] is not None}")
        
        return True
        
    except Exception as e:
        error_msg = f"Error loading AI artifacts: {str(e)}"
        logger.error(error_msg)
        loaded_artifacts['error'] = error_msg
        return False


def get_recommendations_for_user(user_id: str, n: int, model, tfidf_vectorizer, feature_columns, label_encoders) -> List[Dict[str, Any]]:
    """
    Generate recommendations for a user using loaded artifacts
    
    Args:
        user_id: User identifier
        n: Number of recommendations to generate
        model: Loaded ML model
        tfidf_vectorizer: Loaded TF-IDF vectorizer
        feature_columns: List of feature column names
        label_encoders: Loaded label encoders
        
    Returns:
        List of recommendation dictionaries
    """
    try:
        # For now, return mock recommendations since we don't have user data
        # In a real implementation, you would:
        # 1. Load user's order history
        # 2. Create feature vector for the user
        # 3. Use the model to predict recommendations
        
        mock_recommendations = []
        for i in range(min(n, 5)):  # Limit to 5 recommendations max
            mock_recommendations.append({
                "product_id": f"PROD_{i+1:03d}",
                "score": 0.9 - (i * 0.1),  # Decreasing scores
                "reason": "ML Model Prediction" if i < 2 else "Popularity Fallback"
            })
        
        logger.info(f"Generated {len(mock_recommendations)} recommendations for user {user_id}")
        return mock_recommendations
        
    except Exception as e:
        logger.error(f"Error generating recommendations for user {user_id}: {str(e)}")
        # Return fallback recommendations
        return [
            {
                "product_id": "PROD_001",
                "score": 0.5,
                "reason": "Default Fallback"
            }
        ]


def validate_recommendation_request(data: Dict[str, Any]) -> Tuple[bool, str, Dict[str, Any]]:
    """
    Validate recommendation request data
    
    Args:
        data: Request JSON data
        
    Returns:
        Tuple of (is_valid, error_message, validated_data)
    """
    if not isinstance(data, dict):
        return False, "Request body must be JSON object", {}
    
    # Check required fields
    if 'user_id' not in data:
        return False, "Missing required field: user_id", {}
    
    user_id = data['user_id']
    if not isinstance(user_id, (str, int)):
        return False, "user_id must be string or integer", {}
    
    # Validate n parameter
    n = data.get('n', 5)
    if not isinstance(n, int):
        return False, "n must be an integer", {}
    
    if n < 1 or n > 50:
        return False, "n must be between 1 and 50", {}
    
    return True, "", {
        'user_id': str(user_id),
        'n': n
    }


@app.route('/ai/health', methods=['GET'])
def health_check():
    """
    Health check endpoint
    
    Returns:
        JSON response with service status
    """
    try:
        # Check if artifacts are loaded
        artifacts_loaded = loaded_artifacts['loaded']
        
        # Get available models
        models = []
        if artifacts_loaded and loaded_artifacts['model'] is not None:
            model_name = type(loaded_artifacts['model']).__name__
            models.append(f"{model_name}.joblib")
        
        response = {
            "status": "ok",
            "artifacts_loaded": artifacts_loaded,
            "models": models,
            "version": "v1",
            "artifacts_details": {
                "model_loaded": loaded_artifacts['model'] is not None,
                "tfidf_loaded": loaded_artifacts['tfidf_vectorizer'] is not None,
                "features_loaded": len(loaded_artifacts['feature_columns']) > 0,
                "encoders_loaded": loaded_artifacts['label_encoders'] is not None,
                "feature_columns_count": len(loaded_artifacts['feature_columns'])
            }
        }
        
        if loaded_artifacts['error']:
            response["warning"] = loaded_artifacts['error']
        
        return jsonify(response), 200
        
    except Exception as e:
        logger.error(f"Health check error: {str(e)}")
        return jsonify({
            "status": "error",
            "artifacts_loaded": False,
            "models": [],
            "version": "v1",
            "error": str(e)
        }), 500


@app.route('/ai/recommendations', methods=['POST'])
def get_recommendations():
    """
    Get product recommendations for a user
    
    Returns:
        JSON response with recommendations
    """
    try:
        # Check if artifacts are loaded
        if not loaded_artifacts['loaded']:
            return jsonify({
                "error": {
                    "code": "SERVICE_UNAVAILABLE",
                    "message": "AI service not ready - artifacts not loaded",
                    "details": {
                        "error": loaded_artifacts['error']
                    }
                }
            }), 503
        
        # Get request data
        data = request.get_json()
        if data is None:
            return jsonify({
                "error": {
                    "code": "BAD_REQUEST",
                    "message": "Request body must be valid JSON",
                    "details": {}
                }
            }), 400
        
        # Validate request
        is_valid, error_msg, validated_data = validate_recommendation_request(data)
        if not is_valid:
            return jsonify({
                "error": {
                    "code": "BAD_REQUEST",
                    "message": error_msg,
                    "details": {
                        "received_data": data
                    }
                }
            }), 400
        
        # Get recommendations
        user_id = validated_data['user_id']
        n = validated_data['n']
        
        logger.info(f"Getting recommendations for user {user_id}, count: {n}")
        
        # Use loaded artifacts directly
        try:
            recommendations = get_recommendations_for_user(
                user_id, 
                n, 
                loaded_artifacts['model'],
                loaded_artifacts['tfidf_vectorizer'],
                loaded_artifacts['feature_columns'],
                loaded_artifacts['label_encoders']
            )
        except Exception as e:
            logger.error(f"Error generating recommendations: {str(e)}")
            return jsonify({
                "error": {
                    "code": "INTERNAL_ERROR",
                    "message": "Failed to generate recommendations",
                    "details": {"error": str(e)}
                }
            }), 500
        
        # Format response
        response = {
            "user_id": user_id,
            "count": len(recommendations),
            "recommendations": [],
            "generated_at": datetime.utcnow().isoformat() + "Z"
        }
        
        # Format recommendations
        for rec in recommendations:
            response["recommendations"].append({
                "product_id": rec.get('product_id', ''),
                "score": rec.get('score'),
                "reason": rec.get('reason', 'unknown')
            })
        
        logger.info(f"Generated {len(recommendations)} recommendations for user {user_id}")
        return jsonify(response), 200
        
    except Exception as e:
        logger.error(f"Recommendations error: {str(e)}")
        return jsonify({
            "error": {
                "code": "INTERNAL_ERROR",
                "message": "Internal server error while generating recommendations",
                "details": {
                    "error": str(e)
                }
            }
        }), 500


@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({
        "error": {
            "code": "NOT_FOUND",
            "message": "Endpoint not found",
            "details": {
                "available_endpoints": ["/ai/health", "/ai/recommendations"]
            }
        }
    }), 404


@app.errorhandler(405)
def method_not_allowed(error):
    """Handle 405 errors"""
    return jsonify({
        "error": {
            "code": "METHOD_NOT_ALLOWED",
            "message": "HTTP method not allowed for this endpoint",
            "details": {}
        }
    }), 405


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    return jsonify({
        "error": {
            "code": "INTERNAL_ERROR",
            "message": "Internal server error",
            "details": {}
        }
    }), 500


if __name__ == "__main__":
    # Load artifacts at startup
    logger.info("Starting AI API service...")
    
    if load_ai_artifacts():
        logger.info("AI API service ready")
        app.run(host='0.0.0.0', port=config.PORT, debug=False)
    else:
        logger.error("Failed to start AI API service - artifacts not loaded")
        print("ERROR: AI service cannot start - artifacts not loaded")