// Input validation utilities

export const validateMessage = (message) => {
  const errors = [];
  
  if (!message || typeof message !== 'string') {
    errors.push('Message is required');
    return { isValid: false, errors };
  }
  
  const trimmedMessage = message.trim();
  
  if (trimmedMessage.length === 0) {
    errors.push('Message cannot be empty');
  }
  
  if (trimmedMessage.length > 1000) {
    errors.push('Message must be less than 1000 characters');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    value: trimmedMessage
  };
};

export const validatePatientAge = (age) => {
  const errors = [];
  
  if (age === null || age === undefined || age === '') {
    // Age is optional, so null/undefined is valid
    return { isValid: true, errors: [], value: null };
  }
  
  const numericAge = parseInt(age, 10);
  
  if (isNaN(numericAge)) {
    errors.push('Age must be a valid number');
  } else if (numericAge < 0) {
    errors.push('Age cannot be negative');
  } else if (numericAge > 150) {
    errors.push('Age must be less than 150');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    value: errors.length === 0 ? numericAge : null
  };
};

export const validateFile = (file) => {
  const errors = [];
  const maxSize = 10 * 1024 * 1024; // 10MB
  
  if (!file) {
    errors.push('File is required');
    return { isValid: false, errors };
  }
  
  if (file.type !== 'application/pdf') {
    errors.push('Only PDF files are allowed');
  }
  
  if (file.size > maxSize) {
    errors.push('File size must be less than 10MB');
  }
  
  if (file.size === 0) {
    errors.push('File cannot be empty');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    value: file
  };
};

export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  // Remove potentially harmful characters while preserving medical terminology
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .trim();
};

export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const isHealthRelated = (message) => {
  const healthKeywords = [
    'health', 'medical', 'doctor', 'symptom', 'pain', 'treatment', 'medicine',
    'disease', 'illness', 'condition', 'diagnosis', 'therapy', 'medication',
    'hospital', 'clinic', 'patient', 'healthcare', 'wellness', 'fitness',
    'nutrition', 'diet', 'exercise', 'mental health', 'anxiety', 'depression',
    'fever', 'headache', 'cough', 'cold', 'flu', 'infection', 'injury'
  ];
  
  const lowerMessage = message.toLowerCase();
  return healthKeywords.some(keyword => lowerMessage.includes(keyword));
};