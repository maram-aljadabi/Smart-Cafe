/**
 * AI Insights Component for Admin Dashboard - Smart Café
 * Displays AI model performance and recommendation analytics
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Loader2, 
  TrendingUp, 
  Brain, 
  BarChart3, 
  Users, 
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { aiService, AIHealthResponse } from '../../services/aiService';

interface AIInsightsProps {
  className?: string;
}

interface ModelMetrics {
  model: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
}

const AIInsights: React.FC<AIInsightsProps> = ({ className }) => {
  const [healthStatus, setHealthStatus] = useState<AIHealthResponse | null>(null);
  const [modelMetrics, setModelMetrics] = useState<ModelMetrics[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadAIInsights = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Load health status
      const health = await aiService.checkHealth();
      setHealthStatus(health);
      
      // Load model metrics (mock data for now - would come from API)
      const mockMetrics: ModelMetrics[] = [
        {
          model: 'Random Forest',
          accuracy: 0.85,
          precision: 0.82,
          recall: 0.84,
          f1_score: 0.83,
          roc_auc: 0.78
        },
        {
          model: 'Logistic Regression',
          accuracy: 0.78,
          precision: 0.75,
          recall: 0.77,
          f1_score: 0.76,
          roc_auc: 0.72
        },
        {
          model: 'Decision Tree',
          accuracy: 0.65,
          precision: 0.62,
          recall: 0.64,
          f1_score: 0.63,
          roc_auc: 0.58
        }
      ];
      setModelMetrics(mockMetrics);
      
      setLastUpdated(new Date());
    } catch (err: any) {
      setError(err.message || 'Failed to load AI insights');
      console.error('Error loading AI insights:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAIInsights();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ok':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ok':
        return 'bg-green-100 text-green-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getPerformanceColor = (value: number) => {
    if (value >= 0.8) return 'text-green-600';
    if (value >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatPercentage = (value: number) => {
    return `${Math.round(value * 100)}%`;
  };

  // Find the best model based on F1-Score
  const getBestModelIndex = () => {
    if (modelMetrics.length === 0) return -1;
    
    let bestIndex = 0;
    let bestF1Score = modelMetrics[0].f1_score;
    
    for (let i = 1; i < modelMetrics.length; i++) {
      if (modelMetrics[i].f1_score > bestF1Score) {
        bestF1Score = modelMetrics[i].f1_score;
        bestIndex = i;
      }
    }
    
    return bestIndex;
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">AI Insights</h2>
          <p className="text-gray-600 mt-1">
            Monitor AI model performance and recommendation analytics
          </p>
        </div>
        
        <Button
          onClick={loadAIInsights}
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

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error}
            <Button
              variant="outline"
              size="sm"
              onClick={loadAIInsights}
              className="ml-2"
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* AI Service Status */}
      {healthStatus && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              AI Service Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3">
                {getStatusIcon(healthStatus.ai_service.status)}
                <div>
                  <p className="font-medium">Service Status</p>
                  <Badge className={getStatusColor(healthStatus.ai_service.status)}>
                    {healthStatus.ai_service.status}
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Artifacts Loaded</p>
                  <Badge variant="outline">
                    {healthStatus.ai_service.artifacts_loaded ? 'Yes' : 'No'}
                  </Badge>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <BarChart3 className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="font-medium">Models Available</p>
                  <p className="text-sm text-gray-600">
                    {healthStatus.ai_service.models.length} models
                  </p>
                </div>
              </div>
            </div>
            
            {lastUpdated && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-gray-600">
                  Last updated: {lastUpdated.toLocaleString()}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Model Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Model Performance Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
              <span className="ml-2 text-gray-600">Loading metrics...</span>
            </div>
          ) : (
            <div className="space-y-4">
              {modelMetrics.map((metric, index) => {
                const bestModelIndex = getBestModelIndex();
                const isBestModel = index === bestModelIndex;
                
                return (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-gray-900">{metric.model}</h4>
                      {isBestModel && (
                        <Badge variant="outline">
                          Best Model
                        </Badge>
                      )}
                    </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-gray-900">
                        {formatPercentage(metric.accuracy)}
                      </p>
                      <p className="text-sm text-gray-600">Accuracy</p>
                    </div>
                    
                    <div className="text-center">
                      <p className={`text-2xl font-bold ${getPerformanceColor(metric.precision)}`}>
                        {formatPercentage(metric.precision)}
                      </p>
                      <p className="text-sm text-gray-600">Precision</p>
                    </div>
                    
                    <div className="text-center">
                      <p className={`text-2xl font-bold ${getPerformanceColor(metric.recall)}`}>
                        {formatPercentage(metric.recall)}
                      </p>
                      <p className="text-sm text-gray-600">Recall</p>
                    </div>
                    
                    <div className="text-center">
                      <p className={`text-2xl font-bold ${getPerformanceColor(metric.f1_score)}`}>
                        {formatPercentage(metric.f1_score)}
                      </p>
                      <p className="text-sm text-gray-600">F1-Score</p>
                    </div>
                    
                    <div className="text-center">
                      <p className={`text-2xl font-bold ${getPerformanceColor(metric.roc_auc)}`}>
                        {formatPercentage(metric.roc_auc)}
                      </p>
                      <p className="text-sm text-gray-600">ROC-AUC</p>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-20 flex flex-col items-center gap-2">
              <Brain className="h-6 w-6" />
              <span>Retrain Models</span>
            </Button>
            
            <Button variant="outline" className="h-20 flex flex-col items-center gap-2">
              <BarChart3 className="h-6 w-6" />
              <span>View Analytics</span>
            </Button>
            
            <Button variant="outline" className="h-20 flex flex-col items-center gap-2">
              <Users className="h-6 w-6" />
              <span>User Insights</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AIInsights;
