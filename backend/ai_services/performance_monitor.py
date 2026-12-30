"""
Performance Monitor for AI Services - Smart Café
Monitors AI model performance, memory usage, and response times
"""

import time
import psutil
import logging
import json
import os
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
from dataclasses import dataclass, asdict
from collections import defaultdict, deque
import threading
import queue

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@dataclass
class PerformanceMetrics:
    """Performance metrics data class"""
    timestamp: str
    model_name: str
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    roc_auc: float
    response_time_ms: float
    memory_usage_mb: float
    cpu_usage_percent: float
    request_count: int
    error_count: int


@dataclass
class SystemMetrics:
    """System metrics data class"""
    timestamp: str
    total_memory_mb: float
    available_memory_mb: float
    memory_usage_percent: float
    cpu_usage_percent: float
    disk_usage_percent: float
    active_connections: int


class PerformanceMonitor:
    """Performance monitoring system for AI services"""
    
    def __init__(self, max_history: int = 1000):
        self.max_history = max_history
        self.metrics_history: deque = deque(maxlen=max_history)
        self.system_metrics_history: deque = deque(maxlen=max_history)
        self.request_times: Dict[str, List[float]] = defaultdict(list)
        self.error_counts: Dict[str, int] = defaultdict(int)
        self.request_counts: Dict[str, int] = defaultdict(int)
        
        # Performance thresholds
        self.thresholds = {
            'max_response_time_ms': 2000,
            'min_accuracy': 0.6,
            'min_f1_score': 0.6,
            'max_memory_usage_mb': 1000,
            'max_cpu_usage_percent': 80,
            'max_error_rate': 0.1
        }
        
        # Alert system
        self.alerts: queue.Queue = queue.Queue()
        self.alert_callbacks: List[callable] = []
        
        # Start monitoring thread
        self.monitoring_active = True
        self.monitor_thread = threading.Thread(target=self._monitor_system, daemon=True)
        self.monitor_thread.start()
        
        logger.info("Performance monitor initialized")

    def record_prediction(self, model_name: str, response_time_ms: float, 
                         success: bool, metrics: Optional[Dict[str, float]] = None):
        """Record a prediction performance"""
        timestamp = datetime.now().isoformat()
        
        # Get system metrics
        system_metrics = self._get_system_metrics()
        
        # Record request
        self.request_counts[model_name] += 1
        self.request_times[model_name].append(response_time_ms)
        
        if not success:
            self.error_counts[model_name] += 1
        
        # Calculate error rate
        total_requests = self.request_counts[model_name]
        error_rate = self.error_counts[model_name] / total_requests if total_requests > 0 else 0
        
        # Create performance metrics
        perf_metrics = PerformanceMetrics(
            timestamp=timestamp,
            model_name=model_name,
            accuracy=metrics.get('accuracy', 0.0) if metrics else 0.0,
            precision=metrics.get('precision_macro', 0.0) if metrics else 0.0,
            recall=metrics.get('recall_macro', 0.0) if metrics else 0.0,
            f1_score=metrics.get('f1_macro', 0.0) if metrics else 0.0,
            roc_auc=metrics.get('roc_auc_ovr', 0.0) if metrics else 0.0,
            response_time_ms=response_time_ms,
            memory_usage_mb=system_metrics['memory_usage_mb'],
            cpu_usage_percent=system_metrics['cpu_usage_percent'],
            request_count=total_requests,
            error_count=self.error_counts[model_name]
        )
        
        # Add to history
        self.metrics_history.append(perf_metrics)
        
        # Check for alerts
        self._check_performance_alerts(perf_metrics, error_rate)
        
        logger.debug(f"Recorded prediction for {model_name}: {response_time_ms}ms")

    def _get_system_metrics(self) -> Dict[str, float]:
        """Get current system metrics"""
        process = psutil.Process()
        
        return {
            'memory_usage_mb': process.memory_info().rss / 1024 / 1024,
            'cpu_usage_percent': process.cpu_percent(),
            'total_memory_mb': psutil.virtual_memory().total / 1024 / 1024,
            'available_memory_mb': psutil.virtual_memory().available / 1024 / 1024,
            'memory_usage_percent': psutil.virtual_memory().percent,
            'cpu_usage_percent_system': psutil.cpu_percent(),
            'disk_usage_percent': psutil.disk_usage('/').percent
        }

    def _monitor_system(self):
        """Monitor system metrics continuously"""
        while self.monitoring_active:
            try:
                system_metrics = self._get_system_metrics()
                
                sys_metrics = SystemMetrics(
                    timestamp=datetime.now().isoformat(),
                    total_memory_mb=system_metrics['total_memory_mb'],
                    available_memory_mb=system_metrics['available_memory_mb'],
                    memory_usage_percent=system_metrics['memory_usage_percent'],
                    cpu_usage_percent=system_metrics['cpu_usage_percent_system'],
                    disk_usage_percent=system_metrics['disk_usage_percent'],
                    active_connections=0  # Would need to track connections
                )
                
                self.system_metrics_history.append(sys_metrics)
                
                # Check system alerts
                self._check_system_alerts(sys_metrics)
                
                time.sleep(30)  # Check every 30 seconds
                
            except Exception as e:
                logger.error(f"Error in system monitoring: {str(e)}")
                time.sleep(60)  # Wait longer on error

    def _check_performance_alerts(self, metrics: PerformanceMetrics, error_rate: float):
        """Check for performance alerts"""
        alerts = []
        
        # Response time alert
        if metrics.response_time_ms > self.thresholds['max_response_time_ms']:
            alerts.append({
                'type': 'high_response_time',
                'message': f'High response time: {metrics.response_time_ms:.2f}ms',
                'value': metrics.response_time_ms,
                'threshold': self.thresholds['max_response_time_ms']
            })
        
        # Accuracy alert
        if metrics.accuracy < self.thresholds['min_accuracy']:
            alerts.append({
                'type': 'low_accuracy',
                'message': f'Low accuracy: {metrics.accuracy:.3f}',
                'value': metrics.accuracy,
                'threshold': self.thresholds['min_accuracy']
            })
        
        # F1 score alert
        if metrics.f1_score < self.thresholds['min_f1_score']:
            alerts.append({
                'type': 'low_f1_score',
                'message': f'Low F1 score: {metrics.f1_score:.3f}',
                'value': metrics.f1_score,
                'threshold': self.thresholds['min_f1_score']
            })
        
        # Memory usage alert
        if metrics.memory_usage_mb > self.thresholds['max_memory_usage_mb']:
            alerts.append({
                'type': 'high_memory_usage',
                'message': f'High memory usage: {metrics.memory_usage_mb:.2f}MB',
                'value': metrics.memory_usage_mb,
                'threshold': self.thresholds['max_memory_usage_mb']
            })
        
        # Error rate alert
        if error_rate > self.thresholds['max_error_rate']:
            alerts.append({
                'type': 'high_error_rate',
                'message': f'High error rate: {error_rate:.3f}',
                'value': error_rate,
                'threshold': self.thresholds['max_error_rate']
            })
        
        # Send alerts
        for alert in alerts:
            self._send_alert(alert)

    def _check_system_alerts(self, metrics: SystemMetrics):
        """Check for system alerts"""
        alerts = []
        
        # CPU usage alert
        if metrics.cpu_usage_percent > self.thresholds['max_cpu_usage_percent']:
            alerts.append({
                'type': 'high_cpu_usage',
                'message': f'High CPU usage: {metrics.cpu_usage_percent:.1f}%',
                'value': metrics.cpu_usage_percent,
                'threshold': self.thresholds['max_cpu_usage_percent']
            })
        
        # Memory usage alert
        if metrics.memory_usage_percent > 90:
            alerts.append({
                'type': 'high_system_memory',
                'message': f'High system memory usage: {metrics.memory_usage_percent:.1f}%',
                'value': metrics.memory_usage_percent,
                'threshold': 90
            })
        
        # Disk usage alert
        if metrics.disk_usage_percent > 90:
            alerts.append({
                'type': 'high_disk_usage',
                'message': f'High disk usage: {metrics.disk_usage_percent:.1f}%',
                'value': metrics.disk_usage_percent,
                'threshold': 90
            })
        
        # Send alerts
        for alert in alerts:
            self._send_alert(alert)

    def _send_alert(self, alert: Dict[str, Any]):
        """Send alert to registered callbacks"""
        alert['timestamp'] = datetime.now().isoformat()
        
        # Add to alert queue
        self.alerts.put(alert)
        
        # Call registered callbacks
        for callback in self.alert_callbacks:
            try:
                callback(alert)
            except Exception as e:
                logger.error(f"Error in alert callback: {str(e)}")
        
        logger.warning(f"ALERT: {alert['message']}")

    def add_alert_callback(self, callback: callable):
        """Add alert callback function"""
        self.alert_callbacks.append(callback)

    def get_performance_summary(self, hours: int = 24) -> Dict[str, Any]:
        """Get performance summary for the last N hours"""
        cutoff_time = datetime.now() - timedelta(hours=hours)
        
        # Filter metrics by time
        recent_metrics = [
            m for m in self.metrics_history
            if datetime.fromisoformat(m.timestamp) > cutoff_time
        ]
        
        if not recent_metrics:
            return {'error': 'No metrics available for the specified period'}
        
        # Calculate statistics
        model_stats = defaultdict(lambda: {
            'total_requests': 0,
            'total_errors': 0,
            'response_times': [],
            'accuracies': [],
            'f1_scores': []
        })
        
        for metric in recent_metrics:
            model_stats[metric.model_name]['total_requests'] += 1
            model_stats[metric.model_name]['total_errors'] += metric.error_count
            model_stats[metric.model_name]['response_times'].append(metric.response_time_ms)
            model_stats[metric.model_name]['accuracies'].append(metric.accuracy)
            model_stats[metric.model_name]['f1_scores'].append(metric.f1_score)
        
        # Calculate averages
        summary = {}
        for model, stats in model_stats.items():
            if stats['total_requests'] > 0:
                summary[model] = {
                    'total_requests': stats['total_requests'],
                    'error_rate': stats['total_errors'] / stats['total_requests'],
                    'avg_response_time_ms': sum(stats['response_times']) / len(stats['response_times']),
                    'avg_accuracy': sum(stats['accuracies']) / len(stats['accuracies']),
                    'avg_f1_score': sum(stats['f1_scores']) / len(stats['f1_scores']),
                    'max_response_time_ms': max(stats['response_times']),
                    'min_response_time_ms': min(stats['response_times'])
                }
        
        return summary

    def get_system_health(self) -> Dict[str, Any]:
        """Get current system health status"""
        current_metrics = self._get_system_metrics()
        
        return {
            'timestamp': datetime.now().isoformat(),
            'memory_usage_mb': current_metrics['memory_usage_mb'],
            'memory_usage_percent': current_metrics['memory_usage_percent'],
            'cpu_usage_percent': current_metrics['cpu_usage_percent'],
            'disk_usage_percent': current_metrics['disk_usage_percent'],
            'total_requests': sum(self.request_counts.values()),
            'total_errors': sum(self.error_counts.values()),
            'active_models': list(self.request_counts.keys()),
            'status': 'healthy' if current_metrics['memory_usage_percent'] < 80 and 
                     current_metrics['cpu_usage_percent'] < 80 else 'warning'
        }

    def save_metrics_to_file(self, filepath: str):
        """Save metrics to JSON file"""
        try:
            metrics_data = {
                'performance_metrics': [asdict(m) for m in self.metrics_history],
                'system_metrics': [asdict(m) for m in self.system_metrics_history],
                'summary': self.get_performance_summary(),
                'system_health': self.get_system_health()
            }
            
            with open(filepath, 'w') as f:
                json.dump(metrics_data, f, indent=2)
            
            logger.info(f"Metrics saved to {filepath}")
            
        except Exception as e:
            logger.error(f"Error saving metrics: {str(e)}")

    def cleanup_old_metrics(self, days: int = 7):
        """Clean up metrics older than specified days"""
        cutoff_time = datetime.now() - timedelta(days=days)
        
        # Clean performance metrics
        original_count = len(self.metrics_history)
        self.metrics_history = deque([
            m for m in self.metrics_history
            if datetime.fromisoformat(m.timestamp) > cutoff_time
        ], maxlen=self.max_history)
        
        # Clean system metrics
        original_sys_count = len(self.system_metrics_history)
        self.system_metrics_history = deque([
            m for m in self.system_metrics_history
            if datetime.fromisoformat(m.timestamp) > cutoff_time
        ], maxlen=self.max_history)
        
        logger.info(f"Cleaned up {original_count - len(self.metrics_history)} performance metrics")
        logger.info(f"Cleaned up {original_sys_count - len(self.system_metrics_history)} system metrics")

    def stop_monitoring(self):
        """Stop the monitoring system"""
        self.monitoring_active = False
        if self.monitor_thread.is_alive():
            self.monitor_thread.join(timeout=5)
        logger.info("Performance monitoring stopped")


# Global monitor instance
performance_monitor = PerformanceMonitor()


def get_performance_monitor() -> PerformanceMonitor:
    """Get the global performance monitor instance"""
    return performance_monitor


# Decorator for monitoring function performance
def monitor_performance(model_name: str = 'unknown'):
    """Decorator to monitor function performance"""
    def decorator(func):
        def wrapper(*args, **kwargs):
            start_time = time.time()
            success = True
            metrics = None
            
            try:
                result = func(*args, **kwargs)
                
                # Try to extract metrics from result if it's a dict
                if isinstance(result, dict) and any(key in result for key in ['accuracy', 'f1_macro']):
                    metrics = result
                
                return result
                
            except Exception as e:
                success = False
                logger.error(f"Error in {func.__name__}: {str(e)}")
                raise
                
            finally:
                end_time = time.time()
                response_time_ms = (end_time - start_time) * 1000
                
                # Record performance
                performance_monitor.record_prediction(
                    model_name=model_name,
                    response_time_ms=response_time_ms,
                    success=success,
                    metrics=metrics
                )
        
        return wrapper
    return decorator


if __name__ == "__main__":
    # Example usage
    monitor = get_performance_monitor()
    
    # Add alert callback
    def alert_callback(alert):
        print(f"ALERT: {alert['message']}")
    
    monitor.add_alert_callback(alert_callback)
    
    # Simulate some metrics
    for i in range(10):
        monitor.record_prediction(
            model_name='test_model',
            response_time_ms=100 + i * 10,
            success=True,
            metrics={'accuracy': 0.8 + i * 0.01, 'f1_macro': 0.75 + i * 0.01}
        )
        time.sleep(1)
    
    # Print summary
    print("Performance Summary:")
    print(json.dumps(monitor.get_performance_summary(), indent=2))
    
    print("\nSystem Health:")
    print(json.dumps(monitor.get_system_health(), indent=2))
    
    # Save metrics
    monitor.save_metrics_to_file('performance_metrics.json')
    
    # Stop monitoring
    monitor.stop_monitoring()
