"""
AI Services Startup Script - Smart Café
Comprehensive script to start all AI services with proper configuration
"""

import os
import sys
import subprocess
import time
import signal
import threading
import json
import requests
from datetime import datetime
from pathlib import Path

class AIServicesManager:
    """Manager for AI services startup and monitoring"""
    
    def __init__(self):
        self.processes = {}
        self.base_dir = Path(__file__).parent
        self.backend_dir = self.base_dir.parent
        self.frontend_dir = self.backend_dir.parent / "Frontend"
        
        # Service configurations
        self.services = {
            'django': {
                'name': 'Django Backend',
                'command': ['python', 'manage.py', 'runserver'],
                'cwd': str(self.backend_dir),
                'port': 8000,
                'health_url': 'http://localhost:8000/api/ai/health/',
                'startup_time': 10
            },
            'flask_ai': {
                'name': 'Flask AI Service',
                'command': ['python', 'ai_api.py'],
                'cwd': str(self.base_dir),
                'port': 5001,
                'health_url': 'http://localhost:5001/ai/health',
                'startup_time': 5
            },
            'performance_monitor': {
                'name': 'Performance Monitor',
                'command': ['python', 'performance_api.py'],
                'cwd': str(self.base_dir),
                'port': 5002,
                'health_url': 'http://localhost:5002/ai/performance/health',
                'startup_time': 3
            },
            'frontend': {
                'name': 'React Frontend',
                'command': ['npm', 'start'],
                'cwd': str(self.frontend_dir),
                'port': 3000,
                'health_url': 'http://localhost:3000',
                'startup_time': 15
            }
        }
        
        # Setup signal handlers
        signal.signal(signal.SIGINT, self.signal_handler)
        signal.signal(signal.SIGTERM, self.signal_handler)

    def check_dependencies(self):
        """Check if all required dependencies are installed"""
        print("🔍 Checking dependencies...")
        
        # Check Python packages
        required_packages = [
            'flask', 'pandas', 'numpy', 'scikit-learn', 
            'joblib', 'psutil', 'requests'
        ]
        
        missing_packages = []
        for package in required_packages:
            try:
                __import__(package)
            except ImportError:
                missing_packages.append(package)
        
        if missing_packages:
            print(f"❌ Missing Python packages: {', '.join(missing_packages)}")
            print("Run: pip install -r requirements.txt")
            return False
        
        # Check Node.js and npm
        try:
            subprocess.run(['node', '--version'], check=True, capture_output=True)
            subprocess.run(['npm', '--version'], check=True, capture_output=True)
        except (subprocess.CalledProcessError, FileNotFoundError):
            print("❌ Node.js or npm not found")
            print("Please install Node.js from https://nodejs.org/")
            return False
        
        # Check if frontend dependencies are installed
        if not (self.frontend_dir / 'node_modules').exists():
            print("❌ Frontend dependencies not installed")
            print("Run: cd Frontend && npm install")
            return False
        
        print("✅ All dependencies are installed")
        return True

    def check_ai_models(self):
        """Check if AI models are available"""
        print("🤖 Checking AI models...")
        
        models_dir = self.backend_dir / 'ml_models'
        required_files = [
            'best_model.joblib',
            'feature_columns.json',
            'label_encoders.pkl'
        ]
        
        missing_files = []
        for file in required_files:
            if not (models_dir / file).exists():
                missing_files.append(file)
        
        if missing_files:
            print(f"❌ Missing AI model files: {', '.join(missing_files)}")
            print("Run: python retrain_models.py")
            return False
        
        print("✅ AI models are available")
        return True

    def start_service(self, service_name, config):
        """Start a single service"""
        print(f"🚀 Starting {config['name']}...")
        
        try:
            # Start the process
            process = subprocess.Popen(
                config['command'],
                cwd=config['cwd'],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True
            )
            
            self.processes[service_name] = process
            
            # Wait for startup
            print(f"⏳ Waiting for {config['name']} to start...")
            time.sleep(config['startup_time'])
            
            # Check if process is still running
            if process.poll() is not None:
                stdout, stderr = process.communicate()
                print(f"❌ {config['name']} failed to start")
                print(f"Error: {stderr}")
                return False
            
            print(f"✅ {config['name']} started successfully")
            return True
            
        except Exception as e:
            print(f"❌ Error starting {config['name']}: {str(e)}")
            return False

    def check_service_health(self, service_name, config):
        """Check if a service is healthy"""
        try:
            response = requests.get(config['health_url'], timeout=5)
            if response.status_code == 200:
                print(f"✅ {config['name']} is healthy")
                return True
            else:
                print(f"⚠️  {config['name']} returned status {response.status_code}")
                return False
        except requests.exceptions.RequestException as e:
            print(f"❌ {config['name']} health check failed: {str(e)}")
            return False

    def start_all_services(self):
        """Start all AI services"""
        print("🚀 Starting AI Services for Smart Café")
        print("=" * 50)
        
        # Check dependencies first
        if not self.check_dependencies():
            return False
        
        # Check AI models
        if not self.check_ai_models():
            return False
        
        # Start services in order
        service_order = ['django', 'flask_ai', 'performance_monitor', 'frontend']
        
        for service_name in service_order:
            if service_name in self.services:
                config = self.services[service_name]
                
                if not self.start_service(service_name, config):
                    print(f"❌ Failed to start {config['name']}")
                    self.stop_all_services()
                    return False
                
                # Check health for critical services
                if service_name in ['django', 'flask_ai']:
                    if not self.check_service_health(service_name, config):
                        print(f"⚠️  {config['name']} may not be fully ready")
        
        print("\n🎉 All AI services started successfully!")
        self.print_service_status()
        return True

    def print_service_status(self):
        """Print status of all services"""
        print("\n📊 Service Status:")
        print("-" * 30)
        
        for service_name, config in self.services.items():
            if service_name in self.processes:
                process = self.processes[service_name]
                if process.poll() is None:
                    status = "🟢 Running"
                else:
                    status = "🔴 Stopped"
            else:
                status = "⚪ Not Started"
            
            print(f"{config['name']:<20} {status}")
            print(f"  URL: {config['health_url']}")

    def monitor_services(self):
        """Monitor services and restart if needed"""
        print("\n👀 Monitoring services...")
        
        while True:
            try:
                for service_name, config in self.services.items():
                    if service_name in self.processes:
                        process = self.processes[service_name]
                        
                        # Check if process is still running
                        if process.poll() is not None:
                            print(f"⚠️  {config['name']} stopped unexpectedly")
                            
                            # Restart the service
                            if self.start_service(service_name, config):
                                print(f"✅ {config['name']} restarted")
                            else:
                                print(f"❌ Failed to restart {config['name']}")
                
                time.sleep(30)  # Check every 30 seconds
                
            except KeyboardInterrupt:
                break

    def stop_all_services(self):
        """Stop all running services"""
        print("\n🛑 Stopping all services...")
        
        for service_name, process in self.processes.items():
            if process.poll() is None:
                print(f"Stopping {self.services[service_name]['name']}...")
                process.terminate()
                
                # Wait for graceful shutdown
                try:
                    process.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    print(f"Force killing {self.services[service_name]['name']}...")
                    process.kill()
        
        print("✅ All services stopped")

    def signal_handler(self, signum, frame):
        """Handle shutdown signals"""
        print(f"\n🛑 Received signal {signum}, shutting down...")
        self.stop_all_services()
        sys.exit(0)

    def run_tests(self):
        """Run basic tests to verify services"""
        print("\n🧪 Running basic tests...")
        
        # Test Django AI endpoint
        try:
            response = requests.get('http://localhost:8000/api/ai/health/', timeout=10)
            if response.status_code == 200:
                print("✅ Django AI endpoint working")
            else:
                print(f"⚠️  Django AI endpoint returned {response.status_code}")
        except Exception as e:
            print(f"❌ Django AI endpoint test failed: {str(e)}")
        
        # Test Flask AI endpoint
        try:
            response = requests.get('http://localhost:5001/ai/health', timeout=10)
            if response.status_code == 200:
                print("✅ Flask AI endpoint working")
            else:
                print(f"⚠️  Flask AI endpoint returned {response.status_code}")
        except Exception as e:
            print(f"❌ Flask AI endpoint test failed: {str(e)}")
        
        # Test recommendations
        try:
            response = requests.post(
                'http://localhost:5001/ai/recommendations',
                json={'user_id': 'test_user', 'n': 3},
                timeout=10
            )
            if response.status_code == 200:
                data = response.json()
                print(f"✅ Recommendations working - {data.get('count', 0)} recommendations")
            else:
                print(f"⚠️  Recommendations returned {response.status_code}")
        except Exception as e:
            print(f"❌ Recommendations test failed: {str(e)}")

    def show_usage(self):
        """Show usage information"""
        print("\n📖 Usage Information:")
        print("-" * 30)
        print("Services running on:")
        print("  • Django Backend: http://localhost:8000")
        print("  • Flask AI Service: http://localhost:5001")
        print("  • Performance Monitor: http://localhost:5002")
        print("  • React Frontend: http://localhost:3000")
        print("\nAPI Endpoints:")
        print("  • Health Check: GET /ai/health")
        print("  • Recommendations: POST /ai/recommendations")
        print("  • Performance: GET /ai/performance/summary")
        print("\nPress Ctrl+C to stop all services")


def main():
    """Main function"""
    manager = AIServicesManager()
    
    try:
        # Start all services
        if manager.start_all_services():
            # Run basic tests
            manager.run_tests()
            
            # Show usage information
            manager.show_usage()
            
            # Monitor services
            manager.monitor_services()
        else:
            print("❌ Failed to start services")
            sys.exit(1)
            
    except KeyboardInterrupt:
        print("\n🛑 Shutting down...")
        manager.stop_all_services()
    except Exception as e:
        print(f"❌ Unexpected error: {str(e)}")
        manager.stop_all_services()
        sys.exit(1)


if __name__ == "__main__":
    main()
