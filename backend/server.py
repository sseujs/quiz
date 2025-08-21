from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from typing import List, Optional
from models import *
from quiz_service import QuizService
from database import connect_to_mongo, close_mongo_connection, seed_categories, seed_sample_questions


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Create the main app without a prefix
app = FastAPI(title="Nepal PSC Quiz API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Startup and shutdown events
@app.on_event("startup")
async def startup_db_client():
    await connect_to_mongo()
    await seed_categories()
    await seed_sample_questions()

@app.on_event("shutdown")
async def shutdown_db_client():
    await close_mongo_connection()

# Health check
@api_router.get("/")
async def root():
    return {"message": "Nepal PSC Quiz API", "version": "1.0.0"}

# Categories endpoints
@api_router.get("/categories")
async def get_categories():
    """Get all quiz categories"""
    try:
        categories = await QuizService.get_categories()
        return {"categories": [cat.dict() for cat in categories]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/categories")
async def create_category(category_data: CategoryCreate):
    """Create a new category (Admin endpoint)"""
    try:
        category = await QuizService.create_category(category_data)
        return {"category": category.dict()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Questions endpoints
@api_router.get("/questions/random")
async def get_random_questions(count: int = 50):
    """Get random questions for quiz"""
    try:
        questions = await QuizService.get_random_questions(count)
        return {
            "questions": [q.dict() for q in questions],
            "count": len(questions)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/questions/category/{category_id}")
async def get_questions_by_category(category_id: str, count: int = 10):
    """Get questions by category"""
    try:
        questions = await QuizService.get_questions_by_category(category_id, count)
        return {"questions": [q.dict() for q in questions]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/questions")
async def create_question(question_data: QuestionCreate):
    """Create a new question (Admin endpoint)"""
    try:
        question = await QuizService.create_question(question_data)
        return {"question": question.dict()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Quiz session endpoints
@api_router.post("/quiz/start")
async def start_quiz(session_data: QuizSessionStart):
    """Start a new quiz session"""
    try:
        result = await QuizService.start_quiz_session(session_data)
        return result.dict()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/quiz/answer")
async def submit_answer(answer_data: QuizAnswerRequest):
    """Submit an answer for a question"""
    try:
        result = await QuizService.submit_answer(answer_data)
        return result.dict()
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/quiz/skip")
async def skip_question(skip_data: QuizSkipRequest):
    """Skip a question"""
    try:
        result = await QuizService.skip_question(skip_data)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/quiz/submit")
async def submit_quiz(submit_data: QuizSubmitRequest):
    """Submit and finalize quiz"""
    try:
        result = await QuizService.submit_quiz(submit_data)
        return result.dict()
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/quiz/session/{session_id}")
async def get_quiz_session(session_id: str):
    """Get quiz session details"""
    try:
        session_data = await QuizService.get_session(session_id)
        if not session_data:
            raise HTTPException(status_code=404, detail="Session not found")
        return session_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Statistics endpoints
@api_router.get("/stats/overview")
async def get_stats():
    """Get quiz statistics overview"""
    try:
        stats = await QuizService.get_stats()
        return stats.dict()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/leaderboard")
async def get_leaderboard(limit: int = 10):
    """Get quiz leaderboard"""
    try:
        leaderboard = await QuizService.get_leaderboard(limit)
        return {"leaderboard": [entry.dict() for entry in leaderboard]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
