"""
Configuration module for AI API service
Handles configuration settings and path management
"""

import os
from pathlib import Path
from typing import Dict, Any


class Config:
    """Configuration class for AI API service"""
    
    def __init__(self):
        # CORS settings
        self.ALLOWED_ORIGINS = os.getenv('ALLOWED_ORIGINS', '*')
        
        # Server settings
        self.PORT = int(os.getenv('PORT', 5001))
        
        # Logging settings
        self.LOG_LEVEL = os.getenv('LOG_LEVEL', 'INFO')
        
        # Calculate paths relative to this file
        self._base_path = Path(__file__).parent.parent.absolute()
    
    def get_paths(self) -> Dict[str, str]:
        """
        Get standardized paths for the AI service
        
        Returns:
            Dictionary containing all necessary paths
        """
        return {
            "ROOT": str(self._base_path),
            "DATA_PROCESSED": str(self._base_path / "data" / "processed"),
            "ML_MODELS": str(self._base_path / "ml_models"),
            "FEATURES_CSV": str(self._base_path / "data" / "processed" / "orders_features.csv"),
            "BEST_MODEL": str(self._base_path / "ml_models" / "best_model.joblib"),
            "TFIDF": str(self._base_path / "ml_models" / "tfidf_vectorizer.pkl"),
            "ENCODERS": str(self._base_path / "ml_models" / "label_encoders.pkl"),
            "FEATURE_COLS": str(self._base_path / "ml_models" / "feature_columns.json")
        }
    
    def get_cors_origins(self) -> list:
        """
        Get CORS origins as a list
        
        Returns:
            List of allowed origins
        """
        if self.ALLOWED_ORIGINS == '*':
            return ['*']
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(',')]


# Global config instance
config = Config()
