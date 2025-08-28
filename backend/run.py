#!/usr/bin/env python3
"""
Healthcare Chatbot Backend Server
Run this script to start the FastAPI server
"""

import uvicorn
import os
import sys

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

if __name__ == "__main__":
    # Check if .env file exists
    env_file = ".env"
    if not os.path.exists(env_file):
        print("⚠️  Warning: .env file not found. Please create one based on .env.example")
        print("   Some features may not work without proper configuration.")
        print()
    
    print("🚀 Starting Healthcare Chatbot Backend Server...")
    print("📋 Server will be available at: http://localhost:12000")
    print("📚 API Documentation: http://localhost:12000/docs")
    print("🔍 Health Check: http://localhost:12000/health")
    print()
    
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=12000,
        reload=True,
        log_level="info",
        access_log=True
    )