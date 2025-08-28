import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { AlertCircle, Wifi, WifiOff } from 'lucide-react';

import ChatInterface from './components/ChatInterface';
import { healthCheck } from './services/api';

function App() {
  const [isBackendConnected, setIsBackendConnected] = useState(null);
  const [connectionError, setConnectionError] = useState('');

  useEffect(() => {
    checkBackendConnection();
    
    // Check connection periodically
    const interval = setInterval(checkBackendConnection, 30000); // Every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  const checkBackendConnection = async () => {
    try {
      await healthCheck();
      setIsBackendConnected(true);
      setConnectionError('');
    } catch (error) {
      setIsBackendConnected(false);
      setConnectionError(error.message);
    }
  };

  if (isBackendConnected === null) {
    // Loading state
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-4 mx-auto">
            <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Connecting to Healthcare Assistant
          </h2>
          <p className="text-gray-600">
            Please wait while we establish connection...
          </p>
        </div>
      </div>
    );
  }

  if (!isBackendConnected) {
    // Connection error state
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4 mx-auto">
            <WifiOff className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Connection Error
          </h2>
          <p className="text-gray-600 mb-4">
            Unable to connect to the backend server. Please make sure the server is running.
          </p>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
              <div className="text-sm text-red-700">
                <strong>Error:</strong> {connectionError}
              </div>
            </div>
          </div>
          <button
            onClick={checkBackendConnection}
            className="btn-primary"
          >
            Retry Connection
          </button>
          
          <div className="mt-6 text-left bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-800 mb-2">Troubleshooting:</h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Make sure the backend server is running on port 12000</li>
              <li>• Check if you have the required dependencies installed</li>
              <li>• Verify your .env file is configured correctly</li>
              <li>• Try refreshing the page</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Connected state - show main app
  return (
    <div className="App">
      {/* Connection Status Indicator */}
      <div className="fixed top-4 right-4 z-50">
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
          isBackendConnected 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {isBackendConnected ? (
            <>
              <Wifi className="w-4 h-4" />
              Connected
            </>
          ) : (
            <>
              <WifiOff className="w-4 h-4" />
              Disconnected
            </>
          )}
        </div>
      </div>

      {/* Main Chat Interface */}
      <ChatInterface />

      {/* Toast Notifications */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10B981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: '#EF4444',
              secondary: '#fff',
            },
          },
        }}
      />
    </div>
  );
}

export default App;