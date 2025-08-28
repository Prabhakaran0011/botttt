import axios from 'axios';

// API base URL - adjust based on your backend deployment
const API_BASE_URL = 'https://work-1-uggwnckhtuoygczj.prod-runtime.all-hands.dev/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    
    // Handle specific error cases
    if (error.response?.status === 404) {
      throw new Error('Resource not found');
    } else if (error.response?.status === 500) {
      throw new Error('Server error. Please try again later.');
    } else if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout. Please check your connection.');
    }
    
    throw error;
  }
);

// Chat API functions
export const chatAPI = {
  // Send message to chatbot
  sendMessage: async (message, patientAge = null, sessionId = null) => {
    try {
      const response = await api.post('/chat/message', {
        message: message.trim(),
        patient_age: patientAge,
        session_id: sessionId,
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.detail || 'Failed to send message');
    }
  },

  // Create new session
  createSession: async () => {
    try {
      const response = await api.post('/chat/session');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.detail || 'Failed to create session');
    }
  },

  // Get session info
  getSessionInfo: async (sessionId) => {
    try {
      const response = await api.get(`/chat/session/${sessionId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.detail || 'Failed to get session info');
    }
  },

  // Delete session
  deleteSession: async (sessionId) => {
    try {
      const response = await api.delete(`/chat/session/${sessionId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.detail || 'Failed to delete session');
    }
  },

  // Get chat statistics
  getStats: async () => {
    try {
      const response = await api.get('/chat/stats');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.detail || 'Failed to get statistics');
    }
  },
};

// Documents API functions
export const documentsAPI = {
  // Upload PDF document
  uploadPDF: async (file, onProgress = null) => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await api.post('/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onProgress(percentCompleted);
          }
        },
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.detail || 'Failed to upload PDF');
    }
  },

  // Remove document from knowledge base
  removeDocument: async (fileId) => {
    try {
      const response = await api.delete(`/documents/remove/${fileId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.detail || 'Failed to remove document');
    }
  },

  // Get document statistics
  getStats: async () => {
    try {
      const response = await api.get('/documents/stats');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.detail || 'Failed to get document statistics');
    }
  },

  // Clear knowledge base
  clearKnowledgeBase: async () => {
    try {
      const response = await api.post('/documents/clear');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.detail || 'Failed to clear knowledge base');
    }
  },
};

// Health check function
export const healthCheck = async () => {
  try {
    const response = await axios.get('https://work-1-uggwnckhtuoygczj.prod-runtime.all-hands.dev/health', { timeout: 5000 });
    return response.data;
  } catch (error) {
    throw new Error('Backend server is not responding');
  }
};

export default api;