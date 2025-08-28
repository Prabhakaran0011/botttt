import React from 'react';
import { Bot } from 'lucide-react';

const LoadingMessage = () => {
  return (
    <div className="flex gap-3 mb-4">
      {/* Avatar */}
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
        <Bot className="w-4 h-4 text-gray-600" />
      </div>

      {/* Loading Content */}
      <div className="flex-1 max-w-[80%]">
        <div className="inline-block p-3 rounded-lg bg-gray-100">
          <div className="flex items-center gap-2">
            <div className="loading-dots text-gray-600">Thinking</div>
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
        </div>
        
        <div className="text-xs text-gray-500 mt-1">
          Analyzing your question and searching knowledge base...
        </div>
      </div>
    </div>
  );
};

export default LoadingMessage;