#!/usr/bin/env python
"""
Simple script to run Flask AI Service on port 5000
"""

import os
import sys
from pathlib import Path

# Add the current directory to Python path
current_dir = Path(__file__).parent
sys.path.insert(0, str(current_dir))

# Set environment variable for port
os.environ['PORT'] = '5000'

# Import and run the Flask app
from ai_api import app, load_ai_artifacts

if __name__ == "__main__":
    print("Starting Flask AI Service on port 5000...")
    print("Loading AI artifacts...")
    
    # Load artifacts before starting the server
    if load_ai_artifacts():
        print("✅ AI artifacts loaded successfully")
        print("Access the service at: http://localhost:5000")
        print("Health check: http://localhost:5000/ai/health")
        print("Press Ctrl+C to stop")
        
        app.run(host='0.0.0.0', port=5000, debug=False)
    else:
        print("❌ Failed to load AI artifacts. Cannot start service.")
        sys.exit(1)
