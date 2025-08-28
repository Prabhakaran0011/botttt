import React, { useState } from 'react';
import { User, X, Check } from 'lucide-react';
import { validatePatientAge } from '../utils/validation';

const AgePrompt = ({ currentAge, onAgeSet, onClose, isVisible = true }) => {
  const [age, setAge] = useState(currentAge || '');
  const [error, setError] = useState('');

  if (!isVisible) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const validation = validatePatientAge(age);
    if (!validation.isValid) {
      setError(validation.errors[0]);
      return;
    }

    setError('');
    onAgeSet(validation.value);
  };

  const handleSkip = () => {
    onAgeSet(null);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-primary-500" />
            <h3 className="text-lg font-semibold text-gray-800">Patient Information</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="mb-6">
          <p className="text-gray-600 mb-4">
            To provide more personalized health information, please enter the patient's age. 
            This is optional but helps improve response accuracy.
          </p>
          
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="age" className="block text-sm font-medium text-gray-700 mb-2">
                Patient Age (optional)
              </label>
              <input
                type="number"
                id="age"
                value={age}
                onChange={(e) => {
                  setAge(e.target.value);
                  setError('');
                }}
                placeholder="Enter age (0-150)"
                min="0"
                max="150"
                className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                  error ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {error && (
                <div className="text-red-500 text-sm mt-1">{error}</div>
              )}
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                type="submit"
                className="btn-primary flex items-center gap-2 flex-1"
              >
                <Check className="w-4 h-4" />
                Set Age
              </button>
              <button
                type="button"
                onClick={handleSkip}
                className="btn-secondary flex-1"
              >
                Skip
              </button>
            </div>
          </form>
        </div>

        {/* Info */}
        <div className="text-xs text-gray-500 bg-blue-50 border border-blue-200 rounded p-3">
          <div className="flex items-start gap-2">
            <div className="text-blue-600 mt-0.5">ℹ️</div>
            <div>
              Age information helps provide age-appropriate health guidance. 
              You can change this anytime in settings.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgePrompt;