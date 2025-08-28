// Local storage utilities for session persistence

const STORAGE_KEYS = {
  SESSION_ID: 'healthcare_chatbot_session_id',
  PATIENT_AGE: 'healthcare_chatbot_patient_age',
  CHAT_HISTORY: 'healthcare_chatbot_chat_history',
  USER_PREFERENCES: 'healthcare_chatbot_preferences',
};

// Session management
export const sessionStorage = {
  getSessionId: () => {
    return localStorage.getItem(STORAGE_KEYS.SESSION_ID);
  },

  setSessionId: (sessionId) => {
    localStorage.setItem(STORAGE_KEYS.SESSION_ID, sessionId);
  },

  clearSessionId: () => {
    localStorage.removeItem(STORAGE_KEYS.SESSION_ID);
  },
};

// Patient age management
export const patientStorage = {
  getPatientAge: () => {
    const age = localStorage.getItem(STORAGE_KEYS.PATIENT_AGE);
    return age ? parseInt(age, 10) : null;
  },

  setPatientAge: (age) => {
    if (age !== null && age !== undefined) {
      localStorage.setItem(STORAGE_KEYS.PATIENT_AGE, age.toString());
    } else {
      localStorage.removeItem(STORAGE_KEYS.PATIENT_AGE);
    }
  },

  clearPatientAge: () => {
    localStorage.removeItem(STORAGE_KEYS.PATIENT_AGE);
  },
};

// Chat history management
export const chatStorage = {
  getChatHistory: () => {
    try {
      const history = localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY);
      return history ? JSON.parse(history) : [];
    } catch (error) {
      console.error('Error parsing chat history:', error);
      return [];
    }
  },

  setChatHistory: (history) => {
    try {
      localStorage.setItem(STORAGE_KEYS.CHAT_HISTORY, JSON.stringify(history));
    } catch (error) {
      console.error('Error saving chat history:', error);
    }
  },

  addMessage: (message) => {
    try {
      const history = chatStorage.getChatHistory();
      const updatedHistory = [...history, { ...message, timestamp: new Date().toISOString() }];
      
      // Keep only last 50 messages to prevent storage overflow
      const trimmedHistory = updatedHistory.slice(-50);
      chatStorage.setChatHistory(trimmedHistory);
    } catch (error) {
      console.error('Error adding message to history:', error);
    }
  },

  clearChatHistory: () => {
    localStorage.removeItem(STORAGE_KEYS.CHAT_HISTORY);
  },
};

// User preferences management
export const preferencesStorage = {
  getPreferences: () => {
    try {
      const prefs = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
      return prefs ? JSON.parse(prefs) : {
        theme: 'light',
        showSources: true,
        showDisclaimer: true,
        autoScroll: true,
      };
    } catch (error) {
      console.error('Error parsing preferences:', error);
      return {
        theme: 'light',
        showSources: true,
        showDisclaimer: true,
        autoScroll: true,
      };
    }
  },

  setPreferences: (preferences) => {
    try {
      localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(preferences));
    } catch (error) {
      console.error('Error saving preferences:', error);
    }
  },

  updatePreference: (key, value) => {
    try {
      const prefs = preferencesStorage.getPreferences();
      prefs[key] = value;
      preferencesStorage.setPreferences(prefs);
    } catch (error) {
      console.error('Error updating preference:', error);
    }
  },
};

// Clear all stored data
export const clearAllStorage = () => {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
};

// Check if storage is available
export const isStorageAvailable = () => {
  try {
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (error) {
    return false;
  }
};