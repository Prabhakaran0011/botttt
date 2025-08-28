import React from 'react';
import { User, Bot, Clock, ExternalLink } from 'lucide-react';

const ChatMessage = ({ message, isUser, timestamp, sources = [], disclaimer, showSources = true, showDisclaimer = true }) => {
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className={`flex gap-3 mb-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
        isUser ? 'bg-primary-500' : 'bg-gray-200'
      }`}>
        {isUser ? (
          <User className="w-4 h-4 text-white" />
        ) : (
          <Bot className="w-4 h-4 text-gray-600" />
        )}
      </div>

      {/* Message Content */}
      <div className={`flex-1 max-w-[80%] ${isUser ? 'text-right' : 'text-left'}`}>
        {/* Message Bubble */}
        <div className={`inline-block p-3 rounded-lg ${
          isUser 
            ? 'bg-primary-500 text-white' 
            : 'bg-gray-100 text-gray-800'
        }`}>
          <div className="whitespace-pre-wrap break-words">
            {message}
          </div>
        </div>

        {/* Timestamp */}
        {timestamp && (
          <div className={`flex items-center gap-1 mt-1 text-xs text-gray-500 ${
            isUser ? 'justify-end' : 'justify-start'
          }`}>
            <Clock className="w-3 h-3" />
            {formatTime(timestamp)}
          </div>
        )}

        {/* Sources (only for bot messages) */}
        {!isUser && sources && sources.length > 0 && showSources && (
          <div className="mt-2">
            <div className="text-xs text-gray-600 mb-1">Sources:</div>
            <div className="flex flex-wrap gap-1">
              {sources.map((source, index) => (
                <span
                  key={index}
                  className="source-tag"
                  title={source}
                >
                  <ExternalLink className="w-3 h-3 inline mr-1" />
                  {source.length > 30 ? `${source.substring(0, 30)}...` : source}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Medical Disclaimer (only for bot messages) */}
        {!isUser && disclaimer && showDisclaimer && (
          <div className="disclaimer mt-2">
            <div className="flex items-start gap-2">
              <div className="text-yellow-600 mt-0.5">⚠️</div>
              <div className="text-xs">
                {disclaimer}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;