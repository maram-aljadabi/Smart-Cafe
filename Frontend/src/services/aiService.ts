/**
 * AI Service for Smart Café
 * Handles communication with Django AI endpoints
 */

import { apiService as api } from './api';

export interface AIRecommendation {
  product_id: string;
  score: number;
  reason: 'ML Model Prediction' | 'Popularity Fallback' | 'Default Fallback';
}

export interface AIRecommendationsResponse {
  user_id: string;
  user_name: string;
  django_user_id: number;
  ai_recommendations: {
    user_id: string;
    count: number;
    recommendations: AIRecommendation[];
    generated_at: string;
  };
  generated_at: string;
  django_integration: string;
}

export interface AIHealthResponse {
  status: string;
  ai_service: {
    status: string;
    artifacts_loaded: boolean;
    models: string[];
    version: string;
  };
  django_integration: string;
}

export interface AIErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
  };
}

class AIService {

  /**
   * Check AI service health
   */
  async checkHealth(): Promise<AIHealthResponse> {
    try {
      const response = await api.getAIHealth();
      return response;
    } catch (error: any) {
      throw new Error(`AI health check failed: ${error.message}`);
    }
  }

  /**
   * Get AI recommendations for the current user
   */
  async getRecommendations(count: number = 5): Promise<AIRecommendationsResponse> {
    try {
      const response = await api.getAIRecommendations(count);
      return response;
    } catch (error: any) {
      const errorMessage = error.message;
      throw new Error(`Failed to get recommendations: ${errorMessage}`);
    }
  }

  /**
   * Get cached recommendations
   */
  async getCachedRecommendations(count: number = 5): Promise<AIRecommendationsResponse> {
    try {
      const response = await api.getCachedAIRecommendations(count);
      return response.data || response;
    } catch (error: any) {
      const errorMessage = error.message;
      throw new Error(`Failed to get cached recommendations: ${errorMessage}`);
    }
  }

  /**
   * Clear AI cache for current user
   */
  async clearCache(): Promise<{ status: string; message: string; cleared_keys: string[] }> {
    try {
      const response = await api.clearAICache();
      return response;
    } catch (error: any) {
      const errorMessage = error.message;
      throw new Error(`Failed to clear cache: ${errorMessage}`);
    }
  }

  /**
   * Get recommendations with fallback to cache
   */
  async getRecommendationsWithFallback(count: number = 5): Promise<AIRecommendationsResponse> {
    try {
      // Try to get fresh recommendations first
      return await this.getRecommendations(count);
    } catch (error) {
      console.warn('Failed to get fresh recommendations, trying cached:', error);
      try {
        // Fallback to cached recommendations
        return await this.getCachedRecommendations(count);
      } catch (cacheError) {
        console.error('Both fresh and cached recommendations failed:', cacheError);
        throw new Error('AI recommendations are currently unavailable');
      }
    }
  }
}

export const aiService = new AIService();
