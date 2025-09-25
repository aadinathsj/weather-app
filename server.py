#!/usr/bin/env python3
"""
Simple HTTP Server for Weather App
Serves the built React application on localhost:8000
"""

import http.server
import socketserver
import os
import sys
import webbrowser
import threading
import time

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    """Custom handler to serve the React app correctly"""
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory="dist", **kwargs)
    
    def end_headers(self):
        # Add CORS headers for API calls
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()
    
    def do_GET(self):
        # Serve index.html for any route (SPA routing)
        if self.path != '/' and not self.path.startswith('/static') and not '.' in self.path:
            self.path = '/index.html'
        return super().do_GET()

def build_app():
    """Build the React application"""
    print("🔧 Building React application...")
    
    # Check if node_modules exists
    if not os.path.exists('node_modules'):
        print("📦 Installing dependencies...")
        os.system('npm install')
    
    # Build the application
    build_result = os.system('npm run build')
    
    if build_result == 0:
        print("✅ Build completed successfully!")
        return True
    else:
        print("❌ Build failed. Please check the error messages above.")
        return False

def open_browser_delayed(url, delay=2):
    """Open browser after a delay"""
    time.sleep(delay)
    webbrowser.open(url)

def main():
    """Main function to run the server"""
    PORT = 8000
    
    print("🌤️  Weather App Server")
    print("=" * 50)
    
    # Check if dist directory exists, if not build the app
    if not os.path.exists('dist') or not os.listdir('dist'):
        if not build_app():
            sys.exit(1)
    else:
        print("📁 Using existing build in 'dist' directory")
        rebuild = input("🔄 Rebuild the application? (y/N): ").lower().strip()
        if rebuild == 'y' or rebuild == 'yes':
            if not build_app():
                sys.exit(1)
    
    # Start the server
    try:
        with socketserver.TCPServer(("", PORT), CustomHTTPRequestHandler) as httpd:
            server_url = f"http://localhost:{PORT}"
            
            print(f"🚀 Server starting on {server_url}")
            print("📱 Features:")
            print("   • Search weather for any city")
            print("   • 7-day forecast")
            print("   • Futuristic UI design")
            print("   • Real-time weather data from weather.gov")
            print()
            print("💡 Tips:")
            print("   • Try searching for cities like 'New York', 'Los Angeles', 'Chicago'")
            print("   • The app uses the National Weather Service API")
            print("   • Press Ctrl+C to stop the server")
            print()
            print("🌐 Opening browser...")
            
            # Open browser in a separate thread
            browser_thread = threading.Thread(target=open_browser_delayed, args=(server_url,))
            browser_thread.daemon = True
            browser_thread.start()
            
            print(f"✅ Server is running at {server_url}")
            print("   Press Ctrl+C to stop")
            
            httpd.serve_forever()
            
    except KeyboardInterrupt:
        print("\n👋 Server stopped by user")
        sys.exit(0)
    except OSError as e:
        if e.errno == 98:  # Address already in use
            print(f"❌ Port {PORT} is already in use.")
            print("   Please stop any other servers running on this port and try again.")
        else:
            print(f"❌ Server error: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()