/**
 * AI Service Tests - Smart Café
 * Tests for AI service functionality
 */

import { aiService, AIRecommendationsResponse, AIHealthResponse } from '../services/aiService';
import { apiService as api } from '../services/api';

// Mock the API service
jest.mock('../services/api', () => ({
  apiService: {
    get: jest.fn(),
    post: jest.fn(),
    delete: jest.fn(),
  },
}));

const mockApi = api as jest.Mocked<typeof api>;

describe('AIService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('checkHealth', () => {
    it('should return health status successfully', async () => {
      const mockHealthResponse: AIHealthResponse = {
        status: 'success',
        ai_service: {
          status: 'ok',
          artifacts_loaded: true,
          models: ['RandomForestClassifier.joblib'],
          version: 'v1',
        },
        django_integration: 'active',
      };

      mockApi.get.mockResolvedValue({ data: mockHealthResponse });

      const result = await aiService.checkHealth();

      expect(mockApi.get).toHaveBeenCalledWith('/api/ai/health/');
      expect(result).toEqual(mockHealthResponse);
    });

    it('should handle health check errors', async () => {
      const errorMessage = 'AI health check failed: Service unavailable';
      mockApi.get.mockRejectedValue(new Error(errorMessage));

      await expect(aiService.checkHealth()).rejects.toThrow(errorMessage);
    });
  });

  describe('getRecommendations', () => {
    it('should return recommendations successfully', async () => {
      const mockRecommendationsResponse: AIRecommendationsResponse = {
        user_id: 'test_user',
        user_name: 'Test User',
        django_user_id: 1,
        ai_recommendations: {
          user_id: 'test_user',
          count: 3,
          recommendations: [
            {
              product_id: 'prod_1',
              score: 0.85,
              reason: 'ML Model Prediction',
            },
            {
              product_id: 'prod_2',
              score: 0.78,
              reason: 'ML Model Prediction',
            },
          ],
          generated_at: '2024-01-01T12:00:00Z',
        },
        generated_at: '2024-01-01T12:00:00Z',
        django_integration: 'success',
      };

      mockApi.post.mockResolvedValue({ data: mockRecommendationsResponse });

      const result = await aiService.getRecommendations(5);

      expect(mockApi.post).toHaveBeenCalledWith('/api/ai/recommendations/', {
        n: 5,
      });
      expect(result).toEqual(mockRecommendationsResponse);
    });

    it('should handle recommendation errors', async () => {
      const errorMessage = 'Failed to get recommendations: Service error';
      mockApi.post.mockRejectedValue(new Error(errorMessage));

      await expect(aiService.getRecommendations(5)).rejects.toThrow(errorMessage);
    });
  });

  describe('getCachedRecommendations', () => {
    it('should return cached recommendations successfully', async () => {
      const mockCachedResponse = {
        status: 'success',
        source: 'cache',
        data: {
          user_id: 'test_user',
          user_name: 'Test User',
          django_user_id: 1,
          ai_recommendations: {
            user_id: 'test_user',
            count: 3,
            recommendations: [
              {
                product_id: 'prod_1',
                score: 0.85,
                reason: 'ML Model Prediction',
              },
            ],
            generated_at: '2024-01-01T12:00:00Z',
          },
          generated_at: '2024-01-01T12:00:00Z',
          django_integration: 'success',
        },
      };

      mockApi.get.mockResolvedValue({ data: mockCachedResponse });

      const result = await aiService.getCachedRecommendations(5);

      expect(mockApi.get).toHaveBeenCalledWith('/api/ai/recommendations/cached/', {
        params: { n: 5 },
      });
      expect(result).toEqual(mockCachedResponse.data);
    });

    it('should handle cached recommendation errors', async () => {
      const errorMessage = 'Failed to get cached recommendations: Not found';
      mockApi.get.mockRejectedValue(new Error(errorMessage));

      await expect(aiService.getCachedRecommendations(5)).rejects.toThrow(errorMessage);
    });
  });

  describe('clearCache', () => {
    it('should clear cache successfully', async () => {
      const mockClearResponse = {
        status: 'success',
        message: 'Cleared 3 cached recommendations for user test_user',
        cleared_keys: ['ai_recommendations_test_user_5'],
      };

      mockApi.delete.mockResolvedValue({ data: mockClearResponse });

      const result = await aiService.clearCache();

      expect(mockApi.delete).toHaveBeenCalledWith('/api/ai/cache/clear/');
      expect(result).toEqual(mockClearResponse);
    });

    it('should handle cache clear errors', async () => {
      const errorMessage = 'Failed to clear cache: Service error';
      mockApi.delete.mockRejectedValue(new Error(errorMessage));

      await expect(aiService.clearCache()).rejects.toThrow(errorMessage);
    });
  });

  describe('getRecommendationsWithFallback', () => {
    it('should return fresh recommendations when available', async () => {
      const mockFreshResponse: AIRecommendationsResponse = {
        user_id: 'test_user',
        user_name: 'Test User',
        django_user_id: 1,
        ai_recommendations: {
          user_id: 'test_user',
          count: 3,
          recommendations: [
            {
              product_id: 'prod_1',
              score: 0.85,
              reason: 'ML Model Prediction',
            },
          ],
          generated_at: '2024-01-01T12:00:00Z',
        },
        generated_at: '2024-01-01T12:00:00Z',
        django_integration: 'success',
      };

      mockApi.post.mockResolvedValue({ data: mockFreshResponse });

      const result = await aiService.getRecommendationsWithFallback(5);

      expect(mockApi.post).toHaveBeenCalledWith('/api/ai/recommendations/', {
        n: 5,
      });
      expect(result).toEqual(mockFreshResponse);
    });

    it('should fallback to cached recommendations when fresh fails', async () => {
      const mockCachedResponse = {
        status: 'success',
        source: 'cache',
        data: {
          user_id: 'test_user',
          user_name: 'Test User',
          django_user_id: 1,
          ai_recommendations: {
            user_id: 'test_user',
            count: 3,
            recommendations: [
              {
                product_id: 'prod_1',
                score: 0.85,
                reason: 'ML Model Prediction',
              },
            ],
            generated_at: '2024-01-01T12:00:00Z',
          },
          generated_at: '2024-01-01T12:00:00Z',
          django_integration: 'success',
        },
      };

      // Mock fresh recommendations failure
      mockApi.post.mockRejectedValue(new Error('Fresh recommendations failed'));
      // Mock cached recommendations success
      mockApi.get.mockResolvedValue({ data: mockCachedResponse });

      const result = await aiService.getRecommendationsWithFallback(5);

      expect(mockApi.post).toHaveBeenCalledWith('/api/ai/recommendations/', {
        n: 5,
      });
      expect(mockApi.get).toHaveBeenCalledWith('/api/ai/recommendations/cached/', {
        params: { n: 5 },
      });
      expect(result).toEqual(mockCachedResponse.data);
    });

    it('should throw error when both fresh and cached fail', async () => {
      // Mock both fresh and cached recommendations failure
      mockApi.post.mockRejectedValue(new Error('Fresh recommendations failed'));
      mockApi.get.mockRejectedValue(new Error('Cached recommendations failed'));

      await expect(aiService.getRecommendationsWithFallback(5)).rejects.toThrow(
        'AI recommendations are currently unavailable'
      );
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      const networkError = new Error('Network Error');
      mockApi.get.mockRejectedValue(networkError);

      await expect(aiService.checkHealth()).rejects.toThrow('AI health check failed: Network Error');
    });

    it('should handle API response errors', async () => {
      const apiError = {
        response: {
          data: {
            error: {
              message: 'API Error',
            },
          },
        },
      };
      mockApi.post.mockRejectedValue(apiError);

      await expect(aiService.getRecommendations(5)).rejects.toThrow(
        'Failed to get recommendations: API Error'
      );
    });

    it('should handle unknown errors', async () => {
      const unknownError = new Error('Unknown Error');
      mockApi.get.mockRejectedValue(unknownError);

      await expect(aiService.checkHealth()).rejects.toThrow('AI health check failed: Unknown Error');
    });
  });

  describe('Parameter Validation', () => {
    it('should handle different recommendation counts', async () => {
      const mockResponse: AIRecommendationsResponse = {
        user_id: 'test_user',
        user_name: 'Test User',
        django_user_id: 1,
        ai_recommendations: {
          user_id: 'test_user',
          count: 10,
          recommendations: [],
          generated_at: '2024-01-01T12:00:00Z',
        },
        generated_at: '2024-01-01T12:00:00Z',
        django_integration: 'success',
      };

      mockApi.post.mockResolvedValue({ data: mockResponse });

      await aiService.getRecommendations(10);

      expect(mockApi.post).toHaveBeenCalledWith('/api/ai/recommendations/', {
        n: 10,
      });
    });

    it('should use default count when not specified', async () => {
      const mockResponse: AIRecommendationsResponse = {
        user_id: 'test_user',
        user_name: 'Test User',
        django_user_id: 1,
        ai_recommendations: {
          user_id: 'test_user',
          count: 5,
          recommendations: [],
          generated_at: '2024-01-01T12:00:00Z',
        },
        generated_at: '2024-01-01T12:00:00Z',
        django_integration: 'success',
      };

      mockApi.post.mockResolvedValue({ data: mockResponse });

      await aiService.getRecommendations();

      expect(mockApi.post).toHaveBeenCalledWith('/api/ai/recommendations/', {
        n: 5,
      });
    });
  });
});
