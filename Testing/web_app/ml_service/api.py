"""
FastAPI ML Service for Assignment Evaluation
Wraps existing Python ML logic in REST API endpoints
"""

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
import tempfile
import shutil
from contextlib import asynccontextmanager

# Import existing ML modules
from models_loader import ModelLoader
from pdf_processor import PDFProcessor
from assignment_evaluator import AssignmentEvaluator

# Global variables for models (loaded once at startup)
models = None
pdf_processor = None
evaluator = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load ML models on startup"""
    global models, pdf_processor, evaluator
    
    print("=" * 80)
    print("STARTING ML SERVICE - LOADING MODELS")
    print("=" * 80)
    
    # Load models once
    models = ModelLoader(hf_token=None)
    pdf_processor = PDFProcessor(debug=False)
    evaluator = AssignmentEvaluator(models)
    
    print("✓ All models loaded successfully!")
    print("ML Service is ready to accept requests.\n")
    
    yield
    
    # Cleanup (if needed)
    print("Shutting down ML service...")


app = FastAPI(
    title="Assignment Evaluation ML Service",
    description="Python ML microservice for assignment grading",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration - allow Node.js backend to communicate
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5000", "http://localhost:3000"],  # Node backend + React frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================================
# REQUEST/RESPONSE MODELS
# ============================================================================

class QuestionResponse(BaseModel):
    """Response model for detected questions"""
    questionId: str
    questionText: str
    studentAnswer: str


class QuestionEvaluation(BaseModel):
    """Input model for a single question evaluation"""
    questionId: str
    studentAnswer: str
    referenceAnswer: str
    keywords: List[str]


class EvaluateRequest(BaseModel):
    """Request model for evaluation endpoint"""
    questions: List[QuestionEvaluation]


class QuestionResult(BaseModel):
    """Result for a single question"""
    questionId: str
    keywordScore: float
    semanticScore: float
    syntaxScore: float
    overallScore: float
    grade: str
    matchedKeywords: List[str]
    missingKeywords: List[str]
    semanticIssues: List[dict]
    syntaxIssues: List[dict]


class EvaluateResponse(BaseModel):
    """Response model for evaluation"""
    results: List[QuestionResult]
    overallScore: float
    overallGrade: str


# ============================================================================
# API ENDPOINTS
# ============================================================================

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "running",
        "service": "Assignment Evaluation ML Service",
        "version": "1.0.0"
    }


@app.post("/extract-questions", response_model=List[QuestionResponse])
async def extract_questions(file: UploadFile = File(...)):
    """
    Extract questions from uploaded PDF
    
    Steps:
    1. Save uploaded PDF to temp file
    2. Extract text using PDFProcessor
    3. Detect questions automatically
    4. Return structured question data
    """
    
    # Validate file type
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")
    
    # Create temporary file to store PDF
    temp_file = None
    try:
        # Save uploaded file
        with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as temp_file:
            shutil.copyfileobj(file.file, temp_file)
            temp_path = temp_file.name
        
        # Extract text from PDF
        pdf_text = pdf_processor.extract_text_from_pdf(temp_path)
        
        if not pdf_text:
            raise HTTPException(status_code=400, detail="Could not extract text from PDF")
        
        # Detect questions
        questions_dict = pdf_processor.detect_questions(pdf_text)
        
        if not questions_dict:
            # If no questions detected, treat entire document as single answer
            questions_dict = {
                "Q1": {
                    "question": "Full Assignment",
                    "student_answer": pdf_text,
                    "marker": ""
                }
            }
        
        # Convert to response format
        response = []
        for q_num in sorted(questions_dict.keys(), key=lambda x: int(x[1:])):
            q_data = questions_dict[q_num]
            response.append(QuestionResponse(
                questionId=q_num,
                questionText=q_data['question'],
                studentAnswer=q_data['student_answer']
            ))
        
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error in extract_questions: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error processing PDF: {str(e)}")
    
    finally:
        # Cleanup temp file
        if temp_file and os.path.exists(temp_path):
            try:
                os.unlink(temp_path)
            except:
                pass


@app.post("/evaluate", response_model=EvaluateResponse)
async def evaluate_assignment(request: EvaluateRequest):
    """
    Evaluate assignment questions
    
    Steps:
    1. Receive questions with reference answers and keywords
    2. Run ML evaluation for each question
    3. Calculate scores (keyword, semantic, syntax)
    4. Return detailed results
    """
    
    try:
        all_results = []
        total_score = 0.0
        
        for question in request.questions:
            # Evaluate single answer using existing ML logic
            result = evaluator.evaluate_single_answer(
                student_answer=question.studentAnswer,
                reference_answer=question.referenceAnswer,
                expected_keywords=question.keywords
            )
            
            # Convert to response format
            question_result = QuestionResult(
                questionId=question.questionId,
                keywordScore=result['keyword_result']['score'],
                semanticScore=result['semantic_result']['score'],
                syntaxScore=result['syntax_result']['score'],
                overallScore=result['overall_score'],
                grade=result['grade'],
                matchedKeywords=result['keyword_result']['matched'],
                missingKeywords=result['keyword_result']['missing'],
                semanticIssues=result['semantic_result']['issues'],
                syntaxIssues=result['syntax_result']['issues']
            )
            
            all_results.append(question_result)
            total_score += result['overall_score']
        
        # Calculate overall metrics
        avg_score = total_score / len(request.questions) if request.questions else 0.0
        
        # Assign overall grade
        if avg_score >= 0.90:
            overall_grade = "A+ (Excellent)"
        elif avg_score >= 0.80:
            overall_grade = "A (Very Good)"
        elif avg_score >= 0.70:
            overall_grade = "B (Good)"
        elif avg_score >= 0.60:
            overall_grade = "C (Satisfactory)"
        elif avg_score >= 0.50:
            overall_grade = "D (Needs Improvement)"
        else:
            overall_grade = "F (Poor)"
        
        return EvaluateResponse(
            results=all_results,
            overallScore=avg_score,
            overallGrade=overall_grade
        )
        
    except Exception as e:
        print(f"Error in evaluate_assignment: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error evaluating assignment: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
