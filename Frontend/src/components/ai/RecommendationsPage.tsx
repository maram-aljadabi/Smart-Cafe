/**
 * AI Recommendations Page - Smart Café
 * Main page for displaying AI-powered product recommendations
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { Loader2, RefreshCw, Star, TrendingUp, Clock, AlertCircle } from 'lucide-react';
import { aiService, AIRecommendationsResponse, AIRecommendation } from '../../services/aiService';

interface RecommendationsPageProps {
  className?: string;
}

const RecommendationsPage: React.FC<RecommendationsPageProps> = ({ className }) => {
  const [recommendations, setRecommendations] = useState<AIRecommendationsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [recommendationCount, setRecommendationCount] = useState(5);

  const loadRecommendations = async (count: number = 5) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await aiService.getRecommendationsWithFallback(count);
      setRecommendations(data);
      setLastUpdated(new Date());
    } catch (err: any) {
      setError(err.message || 'Failed to load recommendations');
      console.error('Error loading recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  const refreshRecommendations = () => {
    loadRecommendations(recommendationCount);
  };

  const clearCache = async () => {
    try {
      await aiService.clearCache();
      setRecommendations(null);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to clear cache');
    }
  };

  useEffect(() => {
    loadRecommendations(recommendationCount);
  }, [recommendationCount]);

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return 'bg-green-500';
    if (score >= 0.6) return 'bg-yellow-500';
    if (score >= 0.4) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 0.8) return 'Excellent';
    if (score >= 0.6) return 'Good';
    if (score >= 0.4) return 'Fair';
    return 'Poor';
  };

  const getReasonIcon = (reason: string) => {
    switch (reason) {
      case 'ML Model Prediction':
        return <TrendingUp className="h-4 w-4" />;
      case 'Popularity Fallback':
        return <Star className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getReasonColor = (reason: string) => {
    switch (reason) {
      case 'ML Model Prediction':
        return 'bg-blue-100 text-blue-800';
      case 'Popularity Fallback':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">AI Recommendations</h1>
          <p className="text-gray-600 mt-1">
            Personalized product recommendations powered by machine learning
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <select
            value={recommendationCount}
            onChange={(e) => setRecommendationCount(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={3}>3 recommendations</option>
            <option value={5}>5 recommendations</option>
            <option value={10}>10 recommendations</option>
            <option value={15}>15 recommendations</option>
          </select>
          
          <Button
            onClick={refreshRecommendations}
            disabled={loading}
            className="flex items-center gap-2"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh
          </Button>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium">AI Service</span>
            </div>
            <p className="text-2xl font-bold mt-1">
              {recommendations ? 'Active' : 'Loading...'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">Recommendations</span>
            </div>
            <p className="text-2xl font-bold mt-1">
              {recommendations?.ai_recommendations?.count || 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium">Last Updated</span>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {lastUpdated ? lastUpdated.toLocaleTimeString() : 'Never'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error}
            <Button
              variant="outline"
              size="sm"
              onClick={refreshRecommendations}
              className="ml-2"
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Recommendations Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-500" />
            <p className="text-gray-600">Loading AI recommendations...</p>
          </div>
        </div>
      ) : recommendations ? (
        <div className="space-y-4">
          {/* User Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Personalized for You</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{recommendations.user_name}</p>
                  <p className="text-sm text-gray-600">
                    User ID: {recommendations.django_user_id}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">
                    Generated: {new Date(recommendations.generated_at).toLocaleString()}
                  </p>
                  <Badge variant="outline" className="mt-1">
                    {recommendations.django_integration}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recommendations List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendations.ai_recommendations.recommendations.map((rec, index) => (
              <Card key={`${rec.product_id}-${index}`} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg line-clamp-2">
                      Product {rec.product_id}
                    </CardTitle>
                    <Badge
                      className={`${getScoreColor(rec.score)} text-white`}
                    >
                      {Math.round(rec.score * 100)}%
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    {/* Score Bar */}
                    <div>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-600">Confidence</span>
                        <span className="font-medium">{getScoreLabel(rec.score)}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${getScoreColor(rec.score)}`}
                          style={{ width: `${rec.score * 100}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Reason Badge */}
                    <div className="flex items-center gap-2">
                      {getReasonIcon(rec.reason)}
                      <Badge
                        variant="secondary"
                        className={getReasonColor(rec.reason)}
                      >
                        {rec.reason}
                      </Badge>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1">
                        View Details
                      </Button>
                      <Button size="sm" variant="outline">
                        Add to Cart
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <Button onClick={refreshRecommendations} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Get New Recommendations
            </Button>
            <Button onClick={clearCache} variant="outline">
              Clear Cache
            </Button>
          </div>
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-12">
            <TrendingUp className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No Recommendations Available
            </h3>
            <p className="text-gray-600 mb-4">
              Click refresh to load AI recommendations
            </p>
            <Button onClick={refreshRecommendations}>
              Load Recommendations
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default RecommendationsPage;
