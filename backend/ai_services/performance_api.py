"""
Performance API for AI Services - Smart Café
Provides endpoints for monitoring AI performance and system health
"""

import json
from datetime import datetime, timedelta
from flask import Flask, jsonify, request
from flask_cors import CORS
from performance_monitor import get_performance_monitor
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Get performance monitor instance
monitor = get_performance_monitor()


@app.route('/ai/performance/summary', methods=['GET'])
def get_performance_summary():
    """
    Get performance summary for AI models
    
    Query parameters:
    - hours: Number of hours to look back (default: 24)
    - model: Specific model to filter by (optional)
    
    Returns:
        JSON response with performance summary
    """
    try:
        # Get query parameters
        hours = int(request.args.get('hours', 24))
        model_filter = request.args.get('model')
        
        # Get performance summary
        summary = monitor.get_performance_summary(hours=hours)
        
        # Filter by model if specified
        if model_filter and isinstance(summary, dict):
            summary = {k: v for k, v in summary.items() if k == model_filter}
        
        return jsonify({
            'status': 'success',
            'data': summary,
            'timestamp': datetime.now().isoformat(),
            'period_hours': hours
        }), 200
        
    except Exception as e:
        logger.error(f"Error getting performance summary: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500


@app.route('/ai/performance/health', methods=['GET'])
def get_system_health():
    """
    Get current system health status
    
    Returns:
        JSON response with system health metrics
    """
    try:
        health = monitor.get_system_health()
        
        return jsonify({
            'status': 'success',
            'data': health,
            'timestamp': datetime.now().isoformat()
        }), 200
        
    except Exception as e:
        logger.error(f"Error getting system health: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500


@app.route('/ai/performance/alerts', methods=['GET'])
def get_recent_alerts():
    """
    Get recent performance alerts
    
    Query parameters:
    - limit: Maximum number of alerts to return (default: 50)
    
    Returns:
        JSON response with recent alerts
    """
    try:
        limit = int(request.args.get('limit', 50))
        
        # Get alerts from queue
        alerts = []
        while not monitor.alerts.empty() and len(alerts) < limit:
            try:
                alert = monitor.alerts.get_nowait()
                alerts.append(alert)
            except:
                break
        
        return jsonify({
            'status': 'success',
            'data': {
                'alerts': alerts,
                'count': len(alerts)
            },
            'timestamp': datetime.now().isoformat()
        }), 200
        
    except Exception as e:
        logger.error(f"Error getting alerts: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500


@app.route('/ai/performance/metrics', methods=['GET'])
def get_detailed_metrics():
    """
    Get detailed performance metrics
    
    Query parameters:
    - hours: Number of hours to look back (default: 24)
    - format: Response format ('json' or 'csv') (default: 'json')
    
    Returns:
        JSON or CSV response with detailed metrics
    """
    try:
        hours = int(request.args.get('hours', 24))
        format_type = request.args.get('format', 'json')
        
        # Get metrics
        cutoff_time = datetime.now() - timedelta(hours=hours)
        
        # Filter performance metrics
        performance_metrics = [
            {
                'timestamp': m.timestamp,
                'model_name': m.model_name,
                'accuracy': m.accuracy,
                'precision': m.precision,
                'recall': m.recall,
                'f1_score': m.f1_score,
                'roc_auc': m.roc_auc,
                'response_time_ms': m.response_time_ms,
                'memory_usage_mb': m.memory_usage_mb,
                'cpu_usage_percent': m.cpu_usage_percent,
                'request_count': m.request_count,
                'error_count': m.error_count
            }
            for m in monitor.metrics_history
            if datetime.fromisoformat(m.timestamp) > cutoff_time
        ]
        
        # Filter system metrics
        system_metrics = [
            {
                'timestamp': m.timestamp,
                'total_memory_mb': m.total_memory_mb,
                'available_memory_mb': m.available_memory_mb,
                'memory_usage_percent': m.memory_usage_percent,
                'cpu_usage_percent': m.cpu_usage_percent,
                'disk_usage_percent': m.disk_usage_percent,
                'active_connections': m.active_connections
            }
            for m in monitor.system_metrics_history
            if datetime.fromisoformat(m.timestamp) > cutoff_time
        ]
        
        if format_type.lower() == 'csv':
            # Convert to CSV format
            import pandas as pd
            
            if performance_metrics:
                perf_df = pd.DataFrame(performance_metrics)
                perf_csv = perf_df.to_csv(index=False)
            else:
                perf_csv = "No performance metrics available\n"
            
            if system_metrics:
                sys_df = pd.DataFrame(system_metrics)
                sys_csv = sys_df.to_csv(index=False)
            else:
                sys_csv = "No system metrics available\n"
            
            return f"Performance Metrics:\n{perf_csv}\n\nSystem Metrics:\n{sys_csv}", 200, {
                'Content-Type': 'text/csv',
                'Content-Disposition': 'attachment; filename=ai_metrics.csv'
            }
        
        else:
            # Return JSON
            return jsonify({
                'status': 'success',
                'data': {
                    'performance_metrics': performance_metrics,
                    'system_metrics': system_metrics,
                    'summary': monitor.get_performance_summary(hours=hours)
                },
                'timestamp': datetime.now().isoformat(),
                'period_hours': hours
            }), 200
        
    except Exception as e:
        logger.error(f"Error getting detailed metrics: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500


@app.route('/ai/performance/cleanup', methods=['POST'])
def cleanup_old_metrics():
    """
    Clean up old performance metrics
    
    Request body:
    - days: Number of days to keep (default: 7)
    
    Returns:
        JSON response with cleanup results
    """
    try:
        data = request.get_json() or {}
        days = data.get('days', 7)
        
        # Get counts before cleanup
        original_perf_count = len(monitor.metrics_history)
        original_sys_count = len(monitor.system_metrics_history)
        
        # Perform cleanup
        monitor.cleanup_old_metrics(days=days)
        
        # Get counts after cleanup
        new_perf_count = len(monitor.metrics_history)
        new_sys_count = len(monitor.system_metrics_history)
        
        return jsonify({
            'status': 'success',
            'data': {
                'performance_metrics_removed': original_perf_count - new_perf_count,
                'system_metrics_removed': original_sys_count - new_sys_count,
                'performance_metrics_remaining': new_perf_count,
                'system_metrics_remaining': new_sys_count,
                'cleanup_days': days
            },
            'timestamp': datetime.now().isoformat()
        }), 200
        
    except Exception as e:
        logger.error(f"Error cleaning up metrics: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500


@app.route('/ai/performance/export', methods=['POST'])
def export_metrics():
    """
    Export performance metrics to file
    
    Request body:
    - filepath: Path to save the file (optional)
    - format: Export format ('json' or 'csv') (default: 'json')
    
    Returns:
        JSON response with export results
    """
    try:
        data = request.get_json() or {}
        filepath = data.get('filepath', f'ai_metrics_{datetime.now().strftime("%Y%m%d_%H%M%S")}.json')
        format_type = data.get('format', 'json')
        
        if format_type.lower() == 'json':
            monitor.save_metrics_to_file(filepath)
        else:
            # For CSV export, we'll use the metrics endpoint
            return jsonify({
                'status': 'error',
                'message': 'CSV export not implemented for file export. Use /metrics endpoint with format=csv',
                'timestamp': datetime.now().isoformat()
            }), 400
        
        return jsonify({
            'status': 'success',
            'data': {
                'filepath': filepath,
                'format': format_type,
                'exported_at': datetime.now().isoformat()
            },
            'timestamp': datetime.now().isoformat()
        }), 200
        
    except Exception as e:
        logger.error(f"Error exporting metrics: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500


@app.route('/ai/performance/thresholds', methods=['GET', 'POST'])
def manage_thresholds():
    """
    Get or update performance thresholds
    
    GET: Returns current thresholds
    POST: Updates thresholds with new values
    
    Returns:
        JSON response with thresholds
    """
    try:
        if request.method == 'GET':
            return jsonify({
                'status': 'success',
                'data': monitor.thresholds,
                'timestamp': datetime.now().isoformat()
            }), 200
        
        elif request.method == 'POST':
            data = request.get_json()
            if not data:
                return jsonify({
                    'status': 'error',
                    'message': 'No threshold data provided',
                    'timestamp': datetime.now().isoformat()
                }), 400
            
            # Update thresholds
            for key, value in data.items():
                if key in monitor.thresholds:
                    monitor.thresholds[key] = value
                    logger.info(f"Updated threshold {key} to {value}")
            
            return jsonify({
                'status': 'success',
                'data': monitor.thresholds,
                'message': 'Thresholds updated successfully',
                'timestamp': datetime.now().isoformat()
            }), 200
        
    except Exception as e:
        logger.error(f"Error managing thresholds: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500


@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({
        'status': 'error',
        'message': 'Endpoint not found',
        'available_endpoints': [
            '/ai/performance/summary',
            '/ai/performance/health',
            '/ai/performance/alerts',
            '/ai/performance/metrics',
            '/ai/performance/cleanup',
            '/ai/performance/export',
            '/ai/performance/thresholds'
        ],
        'timestamp': datetime.now().isoformat()
    }), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    return jsonify({
        'status': 'error',
        'message': 'Internal server error',
        'timestamp': datetime.now().isoformat()
    }), 500


if __name__ == "__main__":
    logger.info("Starting Performance API service...")
    app.run(host='0.0.0.0', port=5002, debug=False)
