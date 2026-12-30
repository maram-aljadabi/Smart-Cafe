/**
 * AI Recommendations List Component - Smart Café
 * Displays a compact list of AI recommendations
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Loader2, Star, TrendingUp, Clock, ChevronRight } from 'lucide-react';
import { aiService, AIRecommendationsResponse, AIRecommendation } from '../../services/aiService';

interface RecommendationsListProps {
  maxItems?: number;
  showHeader?: boolean;
  className?: string;
  onRecommendationClick?: (recommendation: AIRecommendation) => void;
}

const RecommendationsList: React.FC<RecommendationsListProps> = ({
  maxItems = 5,
  showHeader = true,
  className = '',
  onRecommendationClick
}) => {
  const [recommendations, setRecommendations] = useState<AIRecommendationsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRecommendations = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await aiService.getRecommendationsWithFallback(maxItems);
      setRecommendations(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load recommendations');
      console.error('Error loading recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, [maxItems]);

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-green-600 bg-green-100';
    if (score >= 0.6) return 'text-yellow-600 bg-yellow-100';
    if (score >= 0.4) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const getReasonIcon = (reason: string) => {
    switch (reason) {
      case 'ML Model Prediction':
        return <TrendingUp className="h-3 w-3" />;
      case 'Popularity Fallback':
        return <Star className="h-3 w-3" />;
      default:
        return <Clock className="h-3 w-3" />;
    }
  };

  const handleRecommendationClick = (recommendation: AIRecommendation) => {
    if (onRecommendationClick) {
      onRecommendationClick(recommendation);
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            <span className="ml-2 text-gray-600">Loading recommendations...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="text-center py-4">
            <p className="text-red-600 text-sm mb-2">Failed to load recommendations</p>
            <Button size="sm" onClick={loadRecommendations}>
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!recommendations || !recommendations.ai_recommendations.recommendations.length) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="text-center py-4">
            <TrendingUp className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p className="text-gray-600 text-sm">No recommendations available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      {showHeader && (
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">AI Recommendations</h3>
            <Badge variant="outline" className="text-xs">
              {recommendations.ai_recommendations.count} items
            </Badge>
          </div>
        </div>
      )}
      
      <CardContent className="p-0">
        <div className="divide-y">
          {recommendations.ai_recommendations.recommendations.slice(0, maxItems).map((rec, index) => (
            <div
              key={`${rec.product_id}-${index}`}
              className="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => handleRecommendationClick(rec)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-gray-900 truncate">
                      Product {rec.product_id}
                    </h4>
                    <div className="flex items-center gap-1">
                      {getReasonIcon(rec.reason)}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="secondary"
                      className={`text-xs ${getScoreColor(rec.score)}`}
                    >
                      {Math.round(rec.score * 100)}% confidence
                    </Badge>
                    <span className="text-xs text-gray-500">{rec.reason}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 ml-4">
                  <div className="w-16 bg-gray-200 rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full ${
                        rec.score >= 0.8 ? 'bg-green-500' :
                        rec.score >= 0.6 ? 'bg-yellow-500' :
                        rec.score >= 0.4 ? 'bg-orange-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${rec.score * 100}%` }}
                    ></div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-gray-400" />
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {recommendations.ai_recommendations.recommendations.length > maxItems && (
          <div className="p-4 border-t bg-gray-50">
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-gray-600"
              onClick={() => {/* Navigate to full recommendations page */}}
            >
              View all {recommendations.ai_recommendations.count} recommendations
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecommendationsList;