/**
 * ProductRecommendations Component
 * Displays AI recommendations on product pages for customers
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, RefreshCw, AlertCircle, Star, TrendingUp, Users, ShoppingCart } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { aiService, AIRecommendation, AIRecommendationsResponse } from '@/services/aiService';

interface ProductRecommendationsProps {
  currentProductId?: string;
  onAddToCart?: (productId: string) => void;
  onProductClick?: (productId: string) => void;
  className?: string;
}

export const ProductRecommendations: React.FC<ProductRecommendationsProps> = ({
  currentProductId,
  onAddToCart,
  onProductClick,
  className = ''
}) => {
  const [recommendations, setRecommendations] = useState<AIRecommendationsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadRecommendations = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const data = await aiService.getRecommendationsWithFallback(4);
      setRecommendations(data);
    } catch (err: any) {
      setError(err.message);
      console.error('Error loading recommendations:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, [currentProductId]);

  const handleRefresh = () => {
    loadRecommendations(true);
  };

  const handleProductClick = (productId: string) => {
    if (onProductClick) {
      onProductClick(productId);
    }
  };

  const handleAddToCart = (productId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    if (onAddToCart) {
      onAddToCart(productId);
    }
  };

  const getReasonIcon = (reason: string) => {
    switch (reason) {
      case 'ML Model Prediction':
        return <Star className="h-4 w-4 text-blue-500" />;
      case 'Popularity Fallback':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'Default Fallback':
        return <Users className="h-4 w-4 text-gray-500" />;
      default:
        return <Star className="h-4 w-4 text-gray-500" />;
    }
  };

  const getReasonBadge = (reason: string) => {
    switch (reason) {
      case 'ML Model Prediction':
        return <Badge variant="default" className="bg-blue-100 text-blue-800 text-xs">AI Recommended</Badge>;
      case 'Popularity Fallback':
        return <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">Popular</Badge>;
      case 'Default Fallback':
        return <Badge variant="outline" className="bg-gray-100 text-gray-800 text-xs">Suggested</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">Unknown</Badge>;
    }
  };

  const formatScore = (score: number) => {
    return (score * 100).toFixed(0);
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex items-center justify-center space-x-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading personalized recommendations...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error}
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                className="ml-2"
                disabled={refreshing}
              >
                {refreshing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  if (!recommendations) {
    return null;
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">
            Recommended for You
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            {refreshing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        {recommendations.ai_recommendations.recommendations.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            <AlertCircle className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p>No recommendations available at the moment.</p>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              className="mt-2"
              disabled={refreshing}
            >
              {refreshing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Try Again
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.ai_recommendations.recommendations.map((rec: AIRecommendation, index: number) => (
              <div
                key={`${rec.product_id}-${index}`}
                className="group relative p-4 border rounded-lg hover:shadow-md cursor-pointer transition-all duration-200 bg-white"
                onClick={() => handleProductClick(rec.product_id)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    {getReasonIcon(rec.reason)}
                    <h3 className="font-medium text-gray-900">
                      Product {rec.product_id}
                    </h3>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-600">
                      {formatScore(rec.score)}% match
                    </span>
                    {getReasonBadge(rec.reason)}
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    Recommended #{index + 1}
                  </div>
                  <Button
                    size="sm"
                    onClick={(e) => handleAddToCart(rec.product_id, e)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  >
                    <ShoppingCart className="h-4 w-4 mr-1" />
                    Add to Cart
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {recommendations.generated_at && (
          <div className="mt-4 pt-3 border-t text-xs text-gray-500">
            Personalized recommendations generated: {new Date(recommendations.generated_at).toLocaleString()}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProductRecommendations;
