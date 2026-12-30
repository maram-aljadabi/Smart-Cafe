/**
 * AI Recommendations Sidebar Component - Smart Café
 * Compact sidebar for displaying AI recommendations
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Loader2, Star, TrendingUp, Clock, RefreshCw, X } from 'lucide-react';
import { aiService, AIRecommendationsResponse, AIRecommendation } from '../../services/aiService';

interface RecommendationsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

const RecommendationsSidebar: React.FC<RecommendationsSidebarProps> = ({
  isOpen,
  onClose,
  className = ''
}) => {
  const [recommendations, setRecommendations] = useState<AIRecommendationsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRecommendations = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await aiService.getRecommendationsWithFallback(3);
      setRecommendations(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load recommendations');
      console.error('Error loading recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadRecommendations();
    }
  }, [isOpen]);

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return 'bg-green-500';
    if (score >= 0.6) return 'bg-yellow-500';
    if (score >= 0.4) return 'bg-orange-500';
    return 'bg-red-500';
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

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 ${className}`}>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />
      
      {/* Sidebar */}
      <div className="absolute right-0 top-0 h-full w-80 bg-white shadow-xl">
        <Card className="h-full rounded-none border-0">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">AI Recommendations</CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={loadRecommendations}
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={onClose}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="p-0 h-full overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-500" />
                  <p className="text-gray-600">Loading recommendations...</p>
                </div>
              </div>
            ) : error ? (
              <div className="p-4 text-center">
                <p className="text-red-600 text-sm mb-2">{error}</p>
                <Button size="sm" onClick={loadRecommendations}>
                  Retry
                </Button>
              </div>
            ) : recommendations ? (
              <div className="space-y-4 p-4">
                {/* User Info */}
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-sm font-medium text-gray-900">
                    {recommendations.user_name}
                  </p>
                  <p className="text-xs text-gray-600">
                    Generated: {new Date(recommendations.generated_at).toLocaleTimeString()}
                  </p>
                </div>

                {/* Recommendations */}
                <div className="space-y-3">
                  {recommendations.ai_recommendations.recommendations.map((rec, index) => (
                    <div
                      key={`${rec.product_id}-${index}`}
                      className="border rounded-lg p-3 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-sm text-gray-900">
                          Product {rec.product_id}
                        </h4>
                        <Badge
                          className={`text-xs ${getScoreColor(rec.score)} text-white`}
                        >
                          {Math.round(rec.score * 100)}%
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-2 mb-2">
                        {getReasonIcon(rec.reason)}
                        <span className="text-xs text-gray-600">{rec.reason}</span>
                      </div>
                      
                      <div className="w-full bg-gray-200 rounded-full h-1.5 mb-2">
                        <div
                          className={`h-1.5 rounded-full ${getScoreColor(rec.score)}`}
                          style={{ width: `${rec.score * 100}%` }}
                        ></div>
                      </div>
                      
                      <div className="flex gap-1">
                        <Button size="sm" className="flex-1 text-xs">
                          View
                        </Button>
                        <Button size="sm" variant="outline" className="text-xs">
                          Add
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="pt-4 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => {/* Navigate to full page */}}
                  >
                    View All Recommendations
                  </Button>
                </div>
              </div>
            ) : (
              <div className="p-4 text-center">
                <TrendingUp className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                <p className="text-gray-600 text-sm">No recommendations available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RecommendationsSidebar;