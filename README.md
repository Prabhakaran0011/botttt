# Healthcare Chatbot - AI-Powered Medical Assistant

An intelligent healthcare chatbot built with FastAPI backend and React frontend, featuring PDF knowledge base integration, vector search capabilities, and Gemini AI for comprehensive medical information assistance.

## 🏥 Features

### Backend (FastAPI)
- **PDF Document Processing**: Upload and extract text from medical documents
- **Vector Search**: ChromaDB-powered semantic search for document knowledge
- **Gemini AI Integration**: Fallback AI responses for questions outside PDF scope
- **Session Management**: User session tracking and conversation history
- **RESTful API**: Clean API endpoints for all functionality
- **Security**: Environment variable configuration and input validation

### Frontend (React)
- **Responsive Chat Interface**: Modern, mobile-friendly chat UI
- **Patient Age Management**: Age-specific health guidance
- **File Upload**: Drag-and-drop PDF document upload
- **Session Persistence**: Local storage for chat history and preferences
- **Real-time Validation**: Input validation and error handling
- **Medical Disclaimers**: Clear disclaimers for health information

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure environment variables**:
   ```bash
   cp .env.example .env
   # Edit .env file with your Gemini API key
   ```

4. **Start the backend server**:
   ```bash
   python run.py
   ```
   
   The backend will be available at: http://localhost:12000

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```
   
   The frontend will be available at: http://localhost:12001

## 📁 Project Structure

```
botttt/
├── backend/
│   ├── app/
│   │   ├── api/           # API route handlers
│   │   ├── core/          # Configuration and settings
│   │   ├── models/        # Data models and schemas
│   │   ├── services/      # Business logic services
│   │   └── utils/         # Utility functions
│   ├── tests/             # Test files
│   ├── uploads/           # PDF upload directory
│   ├── requirements.txt   # Python dependencies
│   └── run.py            # Server startup script
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API communication
│   │   ├── utils/         # Utility functions
│   │   └── styles/        # CSS styles
│   ├── public/            # Static assets
│   └── package.json       # Node.js dependencies
└── README.md
```

## 🔧 Configuration

### Backend Environment Variables (.env)

```env
# Gemini AI Configuration
GEMINI_API_KEY=your_gemini_api_key_here

# Server Configuration
DEBUG=true
HOST=0.0.0.0
PORT=12000

# File Upload Settings
MAX_FILE_SIZE=10485760  # 10MB
ALLOWED_EXTENSIONS=pdf

# Vector Database
CHROMA_PERSIST_DIRECTORY=./chroma_db
EMBEDDING_MODEL=all-MiniLM-L6-v2

# Session Management
SESSION_TIMEOUT=3600  # 1 hour
```

### Frontend Configuration

The frontend automatically connects to the backend at `http://localhost:12000`. 
To change this, modify the `API_BASE_URL` in `src/services/api.js`.

## 🔌 API Endpoints

### Chat Endpoints
- `POST /api/chat/message` - Send message to chatbot
- `POST /api/chat/session` - Create new session
- `GET /api/chat/session/{session_id}` - Get session info
- `DELETE /api/chat/session/{session_id}` - Delete session

### Document Endpoints
- `POST /api/documents/upload` - Upload PDF document
- `DELETE /api/documents/remove/{file_id}` - Remove document
- `GET /api/documents/stats` - Get document statistics
- `POST /api/documents/clear` - Clear knowledge base

### Health Check
- `GET /health` - Backend health status
- `GET /api/info` - API information

## 🧪 Testing

### Backend Testing
```bash
cd backend
python -m pytest tests/ -v
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 🔒 Security Features

- **Input Validation**: All user inputs are validated and sanitized
- **Environment Variables**: Sensitive data stored in environment variables
- **CORS Configuration**: Proper CORS setup for frontend-backend communication
- **File Upload Security**: File type and size validation
- **Session Management**: Secure session handling with timeouts
- **Medical Disclaimers**: Clear disclaimers for all health information

## 📱 Usage

1. **Start a Conversation**: Open the frontend and start asking health questions
2. **Set Patient Age**: Optionally set patient age for personalized responses
3. **Upload Documents**: Upload PDF medical documents to enhance knowledge base
4. **Get Responses**: Receive AI-powered responses with sources and disclaimers
5. **Session Persistence**: Your chat history is saved locally

## ⚠️ Important Disclaimers

- **Not Medical Advice**: This chatbot provides general health information only
- **Consult Professionals**: Always consult healthcare professionals for medical advice
- **Emergency Situations**: For medical emergencies, contact emergency services immediately
- **Data Privacy**: Chat history is stored locally in your browser

## 🛠️ Development

### Adding New Features

1. **Backend**: Add new services in `backend/app/services/`
2. **API Routes**: Create new endpoints in `backend/app/api/`
3. **Frontend Components**: Add React components in `frontend/src/components/`
4. **API Integration**: Update API service in `frontend/src/services/api.js`

### Code Style

- **Backend**: Follow PEP 8 Python style guidelines
- **Frontend**: Use ESLint configuration for consistent JavaScript/React code
- **Comments**: Add meaningful comments for complex logic
- **Documentation**: Update README when adding new features

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues:

1. Check the troubleshooting section in the frontend error page
2. Verify your environment variables are set correctly
3. Ensure all dependencies are installed
4. Check the console logs for detailed error messages

For additional support, please open an issue on the repository.