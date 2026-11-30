# Assignment Evaluation System - MERN Stack

A production-ready web application that uses Machine Learning to automatically evaluate student assignments. Built with MERN stack (MongoDB, Express, React, Node.js) and Python ML microservice.

## 🎯 Features

- **User Authentication**: Secure JWT-based authentication with bcrypt password hashing
- **PDF Upload**: Upload assignment PDFs for automated evaluation
- **ML-Powered Analysis**: 
  - Automatic question detection from PDFs
  - Semantic similarity analysis (45% weight)
  - Grammar and syntax checking (35% weight)
  - Keyword matching (20% weight)
- **User-Scoped Data**: Each user has their own assignment history and results
- **Detailed Feedback**: Sentence-level semantic and syntax issue detection
- **Beautiful UI**: Modern, responsive design with Tailwind CSS

## 🏗️ Architecture

```
React Frontend (Vite + Tailwind)
         ↓
Node.js Backend (Express + MongoDB)
         ↓
Python ML Service (FastAPI)
         ↓
ML Models (Transformers, Sentence-BERT)
```

## 📁 Project Structure

```
web_app/
├── frontend/          # React application
│   ├── src/
│   │   ├── pages/     # Login, Register, Dashboard, AnalysisWizard, Results
│   │   ├── utils/     # API client, AuthContext
│   │   └── components/
├── backend/           # Node.js Express server
│   ├── models/        # User, Assignment schemas
│   ├── routes/        # Auth, Assignment routes
│   ├── middleware/    # JWT authentication
│   └── server.js
└── ml_service/        # Python FastAPI service
    ├── api.py         # ML endpoints
    ├── models_loader.py
    ├── pdf_processor.py
    ├── assignment_evaluator.py
    └── requirements.txt
```

## 🚀 Setup Instructions

### Prerequisites

- **Node.js** (v18+)
- **Python** (3.9+)
- **MongoDB** (local or Atlas)

### 1. Python ML Service Setup

```bash
cd web_app/ml_service

# Create virtual environment (recommended)
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Start ML service
python api.py
```

The ML service will run on `http://localhost:8000`

### 2. Backend Setup

```bash
cd web_app/backend

# Install dependencies
npm install

# Configure environment variables
# Edit .env file:
# - Set MONGODB_URI to your MongoDB connection string
# - Change JWT_SECRET to a secure random string

# Start backend server
npm run dev
```

The backend will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd web_app/frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will run on `http://localhost:5173`

## 📖 Usage Guide

### Step 1: Register/Login
1. Open `http://localhost:5173`
2. Create a new account or login

### Step 2: Upload Assignment
1. Click "New Analysis" on dashboard
2. Upload a PDF file (max 10MB)

### Step 3: Analyze
1. Click "Analyze PDF" to extract questions
2. Review detected questions and student answers

### Step 4: Provide Reference Answers
1. For each question, enter:
   - Reference/correct answer
   - Expected keywords (comma-separated)
2. Navigate through questions using Next/Previous
3. Submit for evaluation

### Step 5: View Results
1. See overall score and grade
2. Review per-question breakdown:
   - Keyword match score
   - Semantic similarity score
   - Grammar/syntax score
3. View detailed feedback on semantic and syntax issues

## 🔧 API Endpoints

### Backend (Node.js)

**Authentication**
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user

**Assignments** (Protected)
- `POST /assignments/upload` - Upload PDF
- `POST /assignments/:id/analyze` - Extract questions
- `POST /assignments/:id/evaluate` - Evaluate with references
- `GET /assignments/history` - Get user's assignments
- `GET /assignments/:id` - Get assignment details

### ML Service (Python)

- `POST /extract-questions` - Extract questions from PDF
- `POST /evaluate` - Evaluate answers with ML models

## 🛡️ Security Features

- JWT token authentication
- Password hashing with bcrypt
- User-scoped database queries
- File type and size validation
- CORS configuration
- Protected API routes

## 🧪 ML Models Used

1. **Sentence Transformers** (`all-MiniLM-L6-v2`): Semantic similarity
2. **RoBERTa CoLA** (`textattack/roberta-base-CoLA`): Grammar checking
3. **TF-IDF**: Keyword extraction
4. **PDFPlumber**: PDF text extraction with layout awareness

## 📊 Evaluation Criteria

- **Keywords (20%)**: Presence of expected keywords
- **Semantics (45%)**: Meaning similarity to reference answer
- **Syntax (35%)**: Grammar and sentence structure quality

**Grading Scale:**
- A+ (90-100%): Excellent
- A (80-89%): Very Good
- B (70-79%): Good
- C (60-69%): Satisfactory
- D (50-59%): Needs Improvement
- F (<50%): Poor

## 🎨 Tech Stack

**Frontend:**
- React 18
- Vite
- Tailwind CSS
- React Router
- Axios

**Backend:**
- Node.js
- Express
- MongoDB + Mongoose
- JWT
- Bcrypt
- Multer

**ML Service:**
- Python
- FastAPI
- Transformers
- Sentence-Transformers
- Scikit-learn
- PDFPlumber

## 📝 Environment Variables

**Backend (.env)**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/assignment_checker
JWT_SECRET=your_secret_key_here
ML_SERVICE_URL=http://localhost:8000
```

**ML Service (.env)** (optional)
```
HF_TOKEN=your_huggingface_token  # Optional, for private models
```

## 🐛 Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running
- Check MONGODB_URI in backend/.env

**ML Service Not Responding:**
- Verify Python dependencies are installed
- Check if port 8000 is available
- First run may take time to download ML models

**Frontend Can't Connect:**
- Ensure backend is running on port 5000
- Check CORS settings in backend/server.js

## 📄 License

MIT License - Feel free to use for educational purposes

## 👥 Credits

Built as a final-year project demonstrating full-stack development with ML integration.
