import React, { useState, useEffect, useRef } from 'react';
import { Settings, Upload, Trash2, User, AlertCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import LoadingMessage from './LoadingMessage';
import AgePrompt from './AgePrompt';
import FileUpload from './FileUpload';

import { chatAPI, documentsAPI } from '../services/api';
import { sessionStorage, patientStorage, chatStorage, preferencesStorage } from '../utils/storage';

const ChatInterface = () => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [patientAge, setPatientAge] = useState(null);
  const [showAgePrompt, setShowAgePrompt] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [preferences, setPreferences] = useState(preferencesStorage.getPreferences());
  
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  // Initialize component
  useEffect(() => {
    initializeChat();
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (preferences.autoScroll) {
      scrollToBottom();
    }
  }, [messages, preferences.autoScroll]);

  const initializeChat = async () => {
    try {
      // Load stored data
      const storedSessionId = sessionStorage.getSessionId();
      const storedAge = patientStorage.getPatientAge();
      const storedHistory = chatStorage.getChatHistory();

      setPatientAge(storedAge);
      setMessages(storedHistory);

      // Validate or create session
      if (storedSessionId) {
        try {
          await chatAPI.getSessionInfo(storedSessionId);
          setSessionId(storedSessionId);
        } catch (error) {
          // Session invalid, create new one
          await createNewSession();
        }
      } else {
        await createNewSession();
      }

      // Show age prompt if not set
      if (storedAge === null && storedHistory.length === 0) {
        setShowAgePrompt(true);
      }
    } catch (error) {
      console.error('Failed to initialize chat:', error);
      toast.error('Failed to initialize chat session');
    }
  };

  const createNewSession = async () => {
    try {
      const response = await chatAPI.createSession();
      const newSessionId = response.session_id;
      setSessionId(newSessionId);
      sessionStorage.setSessionId(newSessionId);
    } catch (error) {
      console.error('Failed to create session:', error);
      toast.error('Failed to create chat session');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (message) => {
    if (!message.trim()) return;

    const userMessage = {
      id: Date.now(),
      message: message,
      isUser: true,
      timestamp: new Date().toISOString(),
    };

    // Add user message to chat
    setMessages(prev => [...prev, userMessage]);
    chatStorage.addMessage(userMessage);
    setIsLoading(true);

    try {
      // Send message to API
      const response = await chatAPI.sendMessage(message, patientAge, sessionId);

      const botMessage = {
        id: Date.now() + 1,
        message: response.response,
        isUser: false,
        timestamp: response.timestamp,
        sources: response.sources || [],
        disclaimer: response.disclaimer,
        isFallback: response.is_fallback,
      };

      // Add bot response to chat
      setMessages(prev => [...prev, botMessage]);
      chatStorage.addMessage(botMessage);

      // Update session ID if changed
      if (response.session_id !== sessionId) {
        setSessionId(response.session_id);
        sessionStorage.setSessionId(response.session_id);
      }

    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error(error.message || 'Failed to send message');
      
      // Add error message
      const errorMessage = {
        id: Date.now() + 1,
        message: 'Sorry, I encountered an error. Please try again or consult with a healthcare professional.',
        isUser: false,
        timestamp: new Date().toISOString(),
        sources: [],
        disclaimer: 'This is for informational purposes only. Please consult a healthcare professional for medical advice.',
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAgeSet = (age) => {
    setPatientAge(age);
    patientStorage.setPatientAge(age);
    setShowAgePrompt(false);
    
    if (age !== null) {
      toast.success(`Patient age set to ${age} years`);
    } else {
      toast.success('Age setting skipped');
    }
  };

  const handleFileUpload = async (file, onProgress) => {
    setIsUploading(true);
    try {
      const response = await documentsAPI.uploadPDF(file, onProgress);
      toast.success(`Successfully uploaded ${response.filename}`);
      setShowFileUpload(false);
    } catch (error) {
      console.error('Upload failed:', error);
      toast.error(error.message || 'Failed to upload file');
      throw error;
    } finally {
      setIsUploading(false);
    }
  };

  const handleClearChat = () => {
    if (window.confirm('Are you sure you want to clear the chat history?')) {
      setMessages([]);
      chatStorage.clearChatHistory();
      toast.success('Chat history cleared');
    }
  };

  const handleNewSession = async () => {
    if (window.confirm('Start a new chat session? Current session will be ended.')) {
      await createNewSession();
      setMessages([]);
      chatStorage.clearChatHistory();
      toast.success('New session started');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">🏥</span>
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-800">Healthcare Assistant</h1>
              <p className="text-sm text-gray-600">
                {patientAge ? `Patient age: ${patientAge} years` : 'No age specified'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFileUpload(true)}
              className="p-2 text-gray-600 hover:text-primary-500 hover:bg-gray-100 rounded-lg transition-colors"
              title="Upload PDF Document"
            >
              <Upload className="w-5 h-5" />
            </button>
            
            <button
              onClick={() => setShowAgePrompt(true)}
              className="p-2 text-gray-600 hover:text-primary-500 hover:bg-gray-100 rounded-lg transition-colors"
              title="Set Patient Age"
            >
              <User className="w-5 h-5" />
            </button>
            
            <button
              onClick={handleClearChat}
              className="p-2 text-gray-600 hover:text-red-500 hover:bg-gray-100 rounded-lg transition-colors"
              title="Clear Chat"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div 
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-4 chat-container"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-4">
              <span className="text-2xl">🏥</span>
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Welcome to Healthcare Assistant
            </h2>
            <p className="text-gray-600 max-w-md">
              I'm here to help answer your health questions using medical knowledge and uploaded documents. 
              Ask me anything about health, symptoms, or medical conditions.
            </p>
            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg max-w-md">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div className="text-sm text-yellow-800">
                  <strong>Important:</strong> This chatbot provides general health information only. 
                  Always consult healthcare professionals for medical advice, diagnosis, or treatment.
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message.message}
                isUser={message.isUser}
                timestamp={message.timestamp}
                sources={message.sources}
                disclaimer={message.disclaimer}
                showSources={preferences.showSources}
                showDisclaimer={preferences.showDisclaimer}
              />
            ))}
            
            {isLoading && <LoadingMessage />}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Chat Input */}
      <ChatInput
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        placeholder="Ask me about health, symptoms, or medical conditions..."
      />

      {/* Modals */}
      <AgePrompt
        currentAge={patientAge}
        onAgeSet={handleAgeSet}
        onClose={() => setShowAgePrompt(false)}
        isVisible={showAgePrompt}
      />

      {showFileUpload && (
        <FileUpload
          onFileUpload={handleFileUpload}
          isUploading={isUploading}
          onClose={() => setShowFileUpload(false)}
        />
      )}
    </div>
  );
};

export default ChatInterface;