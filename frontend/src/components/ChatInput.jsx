import React, { useState, useRef } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { validateMessage } from '../utils/validation';

const ChatInput = ({ onSendMessage, isLoading = false, placeholder = "Type your health question..." }) => {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const textareaRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const validation = validateMessage(message);
    if (!validation.isValid) {
      setError(validation.errors[0]);
      return;
    }

    setError('');
    onSendMessage(validation.value);
    setMessage('');
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleInputChange = (e) => {
    setMessage(e.target.value);
    setError('');
    
    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
  };

  return (
    <div className="border-t border-gray-200 bg-white p-4">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="flex-1">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            className={`chat-input min-h-[44px] max-h-[120px] ${
              error ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : ''
            }`}
            disabled={isLoading}
            rows={1}
          />
          {error && (
            <div className="text-red-500 text-sm mt-1">{error}</div>
          )}
        </div>
        
        <button
          type="submit"
          disabled={isLoading || !message.trim()}
          className="btn-primary flex items-center justify-center min-w-[44px] h-[44px]"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </button>
      </form>
      
      <div className="text-xs text-gray-500 mt-2">
        Press Enter to send, Shift+Enter for new line
      </div>
    </div>
  );
};

export default ChatInput;