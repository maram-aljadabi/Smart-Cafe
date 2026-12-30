/**
 * RecommendationsPage Tests - Smart Café
 * Tests for AI recommendations page component
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import RecommendationsPage from '../components/ai/RecommendationsPage';
import { aiService } from '../services/aiService';

// Mock the AI service
jest.mock('../services/aiService', () => ({
  aiService: {
    getRecommendationsWithFallback: jest.fn(),
    clearCache: jest.fn(),
  },
}));

const mockAiService = aiService as jest.Mocked<typeof aiService>;

describe('RecommendationsPage', () => {
  const mockRecommendations = {
    user_id: 'test_user',
    user_name: 'Test User',
    django_user_id: 1,
    ai_recommendations: {
      user_id: 'test_user',
      count: 3,
      recommendations: [
        {
          product_id: 'prod_1',
          product_name: 'Test Product 1',
          score: 0.85,
          reason: 'ML Model Prediction',
        },
        {
          product_id: 'prod_2',
          product_name: 'Test Product 2',
          score: 0.78,
          reason: 'Popularity Fallback',
        },
        {
          product_id: 'prod_3',
          product_name: 'Test Product 3',
          score: 0.65,
          reason: 'Default Fallback',
        },
      ],
      generated_at: '2024-01-01T12:00:00Z',
    },
    generated_at: '2024-01-01T12:00:00Z',
    django_integration: 'success',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state initially', () => {
    mockAiService.getRecommendationsWithFallback.mockImplementation(
      () => new Promise(() => {}) // Never resolves
    );

    render(<RecommendationsPage />);

    expect(screen.getByText('Loading AI recommendations...')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders recommendations successfully', async () => {
    mockAiService.getRecommendationsWithFallback.mockResolvedValue(mockRecommendations);

    render(<RecommendationsPage />);

    await waitFor(() => {
      expect(screen.getByText('AI Recommendations')).toBeInTheDocument();
      expect(screen.getByText('Test User')).toBeInTheDocument();
      expect(screen.getByText('Product prod_1')).toBeInTheDocument();
      expect(screen.getByText('Product prod_2')).toBeInTheDocument();
      expect(screen.getByText('Product prod_3')).toBeInTheDocument();
    });
  });

  it('displays recommendation scores correctly', async () => {
    mockAiService.getRecommendationsWithFallback.mockResolvedValue(mockRecommendations);

    render(<RecommendationsPage />);

    await waitFor(() => {
      expect(screen.getByText('85%')).toBeInTheDocument();
      expect(screen.getByText('78%')).toBeInTheDocument();
      expect(screen.getByText('65%')).toBeInTheDocument();
    });
  });

  it('displays recommendation reasons correctly', async () => {
    mockAiService.getRecommendationsWithFallback.mockResolvedValue(mockRecommendations);

    render(<RecommendationsPage />);

    await waitFor(() => {
      expect(screen.getByText('ML Model Prediction')).toBeInTheDocument();
      expect(screen.getByText('Popularity Fallback')).toBeInTheDocument();
      expect(screen.getByText('Default Fallback')).toBeInTheDocument();
    });
  });

  it('handles refresh button click', async () => {
    mockAiService.getRecommendationsWithFallback.mockResolvedValue(mockRecommendations);

    render(<RecommendationsPage />);

    await waitFor(() => {
      expect(screen.getByText('AI Recommendations')).toBeInTheDocument();
    });

    const refreshButton = screen.getByText('Refresh');
    fireEvent.click(refreshButton);

    expect(mockAiService.getRecommendationsWithFallback).toHaveBeenCalledTimes(2);
  });

  it('handles recommendation count change', async () => {
    mockAiService.getRecommendationsWithFallback.mockResolvedValue(mockRecommendations);

    render(<RecommendationsPage />);

    await waitFor(() => {
      expect(screen.getByText('AI Recommendations')).toBeInTheDocument();
    });

    const countSelect = screen.getByDisplayValue('5 recommendations');
    fireEvent.change(countSelect, { target: { value: '10' } });

    await waitFor(() => {
      expect(mockAiService.getRecommendationsWithFallback).toHaveBeenCalledWith(10);
    });
  });

  it('handles clear cache button click', async () => {
    mockAiService.getRecommendationsWithFallback.mockResolvedValue(mockRecommendations);
    mockAiService.clearCache.mockResolvedValue({
      status: 'success',
      message: 'Cache cleared',
      cleared_keys: ['key1', 'key2'],
    });

    render(<RecommendationsPage />);

    await waitFor(() => {
      expect(screen.getByText('AI Recommendations')).toBeInTheDocument();
    });

    const clearCacheButton = screen.getByText('Clear Cache');
    fireEvent.click(clearCacheButton);

    expect(mockAiService.clearCache).toHaveBeenCalled();
  });

  it('displays error state when recommendations fail', async () => {
    const errorMessage = 'Failed to load recommendations';
    mockAiService.getRecommendationsWithFallback.mockRejectedValue(new Error(errorMessage));

    render(<RecommendationsPage />);

    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
      expect(screen.getByText('Retry')).toBeInTheDocument();
    });
  });

  it('handles retry button click on error', async () => {
    const errorMessage = 'Failed to load recommendations';
    mockAiService.getRecommendationsWithFallback
      .mockRejectedValueOnce(new Error(errorMessage))
      .mockResolvedValueOnce(mockRecommendations);

    render(<RecommendationsPage />);

    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });

    const retryButton = screen.getByText('Retry');
    fireEvent.click(retryButton);

    await waitFor(() => {
      expect(screen.getByText('AI Recommendations')).toBeInTheDocument();
    });

    expect(mockAiService.getRecommendationsWithFallback).toHaveBeenCalledTimes(2);
  });

  it('displays empty state when no recommendations', async () => {
    mockAiService.getRecommendationsWithFallback.mockResolvedValue({
      ...mockRecommendations,
      ai_recommendations: {
        ...mockRecommendations.ai_recommendations,
        recommendations: [],
      },
    });

    render(<RecommendationsPage />);

    await waitFor(() => {
      expect(screen.getByText('No Recommendations Available')).toBeInTheDocument();
      expect(screen.getByText('Click refresh to load AI recommendations')).toBeInTheDocument();
    });
  });

  it('displays status cards correctly', async () => {
    mockAiService.getRecommendationsWithFallback.mockResolvedValue(mockRecommendations);

    render(<RecommendationsPage />);

    await waitFor(() => {
      expect(screen.getByText('AI Service')).toBeInTheDocument();
      expect(screen.getByText('Active')).toBeInTheDocument();
      expect(screen.getByText('Recommendations')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('Last Updated')).toBeInTheDocument();
    });
  });

  it('handles view details button click', async () => {
    mockAiService.getRecommendationsWithFallback.mockResolvedValue(mockRecommendations);

    render(<RecommendationsPage />);

    await waitFor(() => {
      expect(screen.getByText('AI Recommendations')).toBeInTheDocument();
    });

    const viewDetailsButtons = screen.getAllByText('View Details');
    expect(viewDetailsButtons).toHaveLength(3);

    fireEvent.click(viewDetailsButtons[0]);
    // In a real implementation, this would trigger navigation or modal
  });

  it('handles add to cart button click', async () => {
    mockAiService.getRecommendationsWithFallback.mockResolvedValue(mockRecommendations);

    render(<RecommendationsPage />);

    await waitFor(() => {
      expect(screen.getByText('AI Recommendations')).toBeInTheDocument();
    });

    const addToCartButtons = screen.getAllByText('Add to Cart');
    expect(addToCartButtons).toHaveLength(3);

    fireEvent.click(addToCartButtons[0]);
    // In a real implementation, this would add item to cart
  });

  it('displays confidence levels correctly', async () => {
    mockAiService.getRecommendationsWithFallback.mockResolvedValue(mockRecommendations);

    render(<RecommendationsPage />);

    await waitFor(() => {
      expect(screen.getByText('Excellent')).toBeInTheDocument(); // 85%
      expect(screen.getByText('Good')).toBeInTheDocument(); // 78%
      expect(screen.getByText('Fair')).toBeInTheDocument(); // 65%
    });
  });

  it('handles different recommendation counts', async () => {
    const recommendationsWithMoreItems = {
      ...mockRecommendations,
      ai_recommendations: {
        ...mockRecommendations.ai_recommendations,
        count: 15,
        recommendations: Array.from({ length: 15 }, (_, i) => ({
          product_id: `prod_${i + 1}`,
          product_name: `Test Product ${i + 1}`,
          score: 0.8 - i * 0.05,
          reason: 'ML Model Prediction',
        })),
      },
    };

    mockAiService.getRecommendationsWithFallback.mockResolvedValue(recommendationsWithMoreItems);

    render(<RecommendationsPage />);

    await waitFor(() => {
      expect(screen.getByText('AI Recommendations')).toBeInTheDocument();
      expect(screen.getByText('15')).toBeInTheDocument();
    });
  });
});
