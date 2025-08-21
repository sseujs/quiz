from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import uuid


class Category(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    icon: str
    question_count: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class CategoryCreate(BaseModel):
    name: str
    icon: str


class Question(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    category: str
    category_id: Optional[str] = None
    question: str
    options: List[str]
    correct_answer: int  # Index 0-3
    explanation: str
    difficulty: str = "medium"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class QuestionCreate(BaseModel):
    category: str
    question: str
    options: List[str]
    correct_answer: int
    explanation: str
    difficulty: str = "medium"


class QuizSession(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    player_name: Optional[str] = "Anonymous"
    question_ids: List[str]
    start_time: datetime = Field(default_factory=datetime.utcnow)
    end_time: Optional[datetime] = None
    total_time_minutes: int = 45
    status: str = "active"  # "active", "completed", "expired"
    created_at: datetime = Field(default_factory=datetime.utcnow)


class QuizSessionStart(BaseModel):
    player_name: Optional[str] = "Anonymous"


class QuizAnswer(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    question_index: int
    question_id: str
    selected_answer: Optional[int] = None  # null if skipped
    correct_answer: int
    is_correct: bool = False
    is_skipped: bool = False
    time_used: Optional[int] = 0  # seconds
    answered_at: datetime = Field(default_factory=datetime.utcnow)


class QuizAnswerRequest(BaseModel):
    session_id: str
    question_index: int
    selected_answer: int
    time_used: Optional[int] = 0


class QuizSkipRequest(BaseModel):
    session_id: str
    question_index: int


class QuizSubmitRequest(BaseModel):
    session_id: str


class QuizResult(BaseModel):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    player_name: str
    final_score: float
    total_questions: int
    correct_answers: int
    wrong_answers: int
    skipped_questions: int
    percentage: float
    time_taken: str  # "23:45"
    completed_at: datetime = Field(default_factory=datetime.utcnow)


class QuestionResponse(BaseModel):
    id: str
    category: str
    question: str
    options: List[str]
    # Note: correctAnswer and explanation not included in response during quiz
    
    
class QuestionWithAnswer(QuestionResponse):
    correct_answer: int
    explanation: str


class QuizStartResponse(BaseModel):
    session_id: str
    questions: List[QuestionResponse]
    start_time: datetime
    total_time_minutes: int


class QuizAnswerResponse(BaseModel):
    correct: bool
    current_score: float
    explanation: str


class QuizSubmitResponse(BaseModel):
    final_score: float
    total_questions: int
    correct_answers: int
    wrong_answers: int
    skipped_questions: int
    percentage: float
    time_taken: str
    results: List[dict]


class StatsOverview(BaseModel):
    total_questions: int
    total_categories: int
    average_score: float
    total_attempts: int


class LeaderboardEntry(BaseModel):
    player_name: str
    score: float
    percentage: float
    time_taken: str
    date: datetime