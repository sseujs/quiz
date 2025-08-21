from typing import List, Dict, Optional
import random
from datetime import datetime, timedelta
from database import get_collection
from models import *
import logging

logger = logging.getLogger(__name__)

class QuizService:
    
    @staticmethod
    async def get_categories() -> List[Category]:
        """Get all categories with question counts"""
        collection = await get_collection("categories")
        categories = await collection.find().to_list(100)
        return [Category(**cat) for cat in categories if cat]
    
    @staticmethod
    async def create_category(category_data: CategoryCreate) -> Category:
        """Create a new category"""
        collection = await get_collection("categories")
        category = Category(**category_data.dict())
        await collection.insert_one(category.dict())
        return category
    
    @staticmethod
    async def get_random_questions(count: int = 50) -> List[Question]:
        """Get random questions ensuring category distribution"""
        collection = await get_collection("questions")
        
        # Get total question count
        total_questions = await collection.count_documents({})
        if total_questions < count:
            # If not enough questions, get all available
            questions = await collection.find().to_list(total_questions)
        else:
            # Get random sample
            questions = await collection.aggregate([
                {"$sample": {"size": count}}
            ]).to_list(count)
        
        return [Question(**q) for q in questions if q]
    
    @staticmethod
    async def get_questions_by_category(category_id: str, count: int = 10) -> List[Question]:
        """Get questions by category"""
        collection = await get_collection("questions")
        questions = await collection.find({"category_id": category_id}).limit(count).to_list(count)
        return [Question(**q) for q in questions if q]
    
    @staticmethod
    async def create_question(question_data: QuestionCreate) -> Question:
        """Create a new question"""
        collection = await get_collection("questions")
        categories_collection = await get_collection("categories")
        
        question = Question(**question_data.dict())
        await collection.insert_one(question.dict())
        
        # Update category question count
        await categories_collection.update_one(
            {"name": question.category},
            {"$inc": {"question_count": 1}}
        )
        
        return question
    
    @staticmethod
    async def start_quiz_session(session_data: QuizSessionStart) -> QuizStartResponse:
        """Start a new quiz session"""
        # Get random questions
        questions = await QuizService.get_random_questions(50)
        
        if not questions:
            raise ValueError("No questions available")
        
        # Create quiz session
        session = QuizSession(
            player_name=session_data.player_name,
            question_ids=[q.id for q in questions]
        )
        
        collection = await get_collection("quiz_sessions")
        await collection.insert_one(session.dict())
        
        # Prepare questions for response (without answers)
        question_responses = []
        for q in questions:
            question_responses.append(QuestionResponse(
                id=q.id,
                category=q.category,
                question=q.question,
                options=q.options
            ))
        
        return QuizStartResponse(
            session_id=session.session_id,
            questions=question_responses,
            start_time=session.start_time,
            total_time_minutes=session.total_time_minutes
        )
    
    @staticmethod
    async def submit_answer(answer_data: QuizAnswerRequest) -> QuizAnswerResponse:
        """Submit an answer for a question"""
        sessions_collection = await get_collection("quiz_sessions")
        answers_collection = await get_collection("quiz_answers")
        questions_collection = await get_collection("questions")
        
        # Validate session
        session = await sessions_collection.find_one({"session_id": answer_data.session_id})
        if not session:
            raise ValueError("Invalid session")
        
        if session["status"] != "active":
            raise ValueError("Session is not active")
        
        # Check if session has expired
        session_obj = QuizSession(**session)
        elapsed_time = datetime.utcnow() - session_obj.start_time
        if elapsed_time.total_seconds() > (session_obj.total_time_minutes * 60):
            await sessions_collection.update_one(
                {"session_id": answer_data.session_id},
                {"$set": {"status": "expired"}}
            )
            raise ValueError("Session has expired")
        
        # Check if question already answered
        existing_answer = await answers_collection.find_one({
            "session_id": answer_data.session_id,
            "question_index": answer_data.question_index
        })
        
        if existing_answer:
            raise ValueError("Question already answered")
        
        # Get question details
        question_id = session["question_ids"][answer_data.question_index]
        question = await questions_collection.find_one({"id": question_id})
        
        if not question:
            raise ValueError("Question not found")
        
        question_obj = Question(**question)
        is_correct = answer_data.selected_answer == question_obj.correct_answer
        
        # Create answer record
        answer = QuizAnswer(
            session_id=answer_data.session_id,
            question_index=answer_data.question_index,
            question_id=question_id,
            selected_answer=answer_data.selected_answer,
            correct_answer=question_obj.correct_answer,
            is_correct=is_correct,
            is_skipped=False,
            time_used=answer_data.time_used
        )
        
        await answers_collection.insert_one(answer.dict())
        
        # Calculate current score
        current_score = await QuizService.calculate_current_score(answer_data.session_id)
        
        return QuizAnswerResponse(
            correct=is_correct,
            current_score=current_score,
            explanation=question_obj.explanation
        )
    
    @staticmethod
    async def skip_question(skip_data: QuizSkipRequest) -> Dict[str, bool]:
        """Skip a question"""
        sessions_collection = await get_collection("quiz_sessions")
        answers_collection = await get_collection("quiz_answers")
        
        # Validate session
        session = await sessions_collection.find_one({"session_id": skip_data.session_id})
        if not session:
            raise ValueError("Invalid session")
        
        # Check if already answered or skipped
        existing_answer = await answers_collection.find_one({
            "session_id": skip_data.session_id,
            "question_index": skip_data.question_index
        })
        
        if existing_answer:
            return {"success": False, "message": "Question already processed"}
        
        # Create skip record
        question_id = session["question_ids"][skip_data.question_index]
        questions_collection = await get_collection("questions")
        question = await questions_collection.find_one({"id": question_id})
        
        if not question:
            raise ValueError("Question not found")
        
        question_obj = Question(**question)
        
        answer = QuizAnswer(
            session_id=skip_data.session_id,
            question_index=skip_data.question_index,
            question_id=question_id,
            selected_answer=None,
            correct_answer=question_obj.correct_answer,
            is_correct=False,
            is_skipped=True,
            time_used=0
        )
        
        await answers_collection.insert_one(answer.dict())
        
        return {"success": True}
    
    @staticmethod
    async def calculate_current_score(session_id: str) -> float:
        """Calculate current score for a session"""
        answers_collection = await get_collection("quiz_answers")
        answers = await answers_collection.find({"session_id": session_id}).to_list(100)
        
        score = 0.0
        marks_per_question = 2.0
        penalty_per_wrong = 0.4
        
        for answer in answers:
            if answer["is_skipped"]:
                continue  # No points for skipped
            elif answer["is_correct"]:
                score += marks_per_question
            else:
                score -= penalty_per_wrong
        
        return max(0.0, score)  # Ensure score doesn't go below 0
    
    @staticmethod
    async def submit_quiz(submit_data: QuizSubmitRequest) -> QuizSubmitResponse:
        """Submit and finalize quiz"""
        sessions_collection = await get_collection("quiz_sessions")
        answers_collection = await get_collection("quiz_answers")
        results_collection = await get_collection("quiz_results")
        
        # Get session
        session = await sessions_collection.find_one({"session_id": submit_data.session_id})
        if not session:
            raise ValueError("Invalid session")
        
        session_obj = QuizSession(**session)
        
        # Mark session as completed
        end_time = datetime.utcnow()
        await sessions_collection.update_one(
            {"session_id": submit_data.session_id},
            {"$set": {"status": "completed", "end_time": end_time}}
        )
        
        # Get all answers
        answers = await answers_collection.find({"session_id": submit_data.session_id}).to_list(100)
        
        # Calculate final statistics
        total_questions = len(session_obj.question_ids)
        answered_questions = [a for a in answers if not a["is_skipped"]]
        correct_answers = len([a for a in answered_questions if a["is_correct"]])
        wrong_answers = len([a for a in answered_questions if not a["is_correct"]])
        skipped_questions = len([a for a in answers if a["is_skipped"]])
        
        final_score = await QuizService.calculate_current_score(submit_data.session_id)
        percentage = (correct_answers / total_questions) * 100 if total_questions > 0 else 0
        
        # Calculate time taken
        time_taken_seconds = (end_time - session_obj.start_time).total_seconds()
        time_taken_minutes = int(time_taken_seconds // 60)
        time_taken_seconds_remainder = int(time_taken_seconds % 60)
        time_taken_str = f"{time_taken_minutes}:{time_taken_seconds_remainder:02d}"
        
        # Create result record
        result = QuizResult(
            session_id=submit_data.session_id,
            player_name=session_obj.player_name,
            final_score=final_score,
            total_questions=total_questions,
            correct_answers=correct_answers,
            wrong_answers=wrong_answers,
            skipped_questions=skipped_questions,
            percentage=percentage,
            time_taken=time_taken_str
        )
        
        await results_collection.insert_one(result.dict())
        
        # Prepare results array
        results_array = []
        for i, answer in enumerate(answers):
            results_array.append({
                "question_index": answer["question_index"],
                "correct": answer["is_correct"],
                "selected_answer": answer["selected_answer"],
                "correct_answer": answer["correct_answer"],
                "skipped": answer["is_skipped"]
            })
        
        return QuizSubmitResponse(
            final_score=final_score,
            total_questions=total_questions,
            correct_answers=correct_answers,
            wrong_answers=wrong_answers,
            skipped_questions=skipped_questions,
            percentage=percentage,
            time_taken=time_taken_str,
            results=results_array
        )
    
    @staticmethod
    async def get_session(session_id: str) -> Optional[Dict]:
        """Get session details"""
        sessions_collection = await get_collection("quiz_sessions")
        answers_collection = await get_collection("quiz_answers")
        
        session = await sessions_collection.find_one({"session_id": session_id})
        if not session:
            return None
        
        answers = await answers_collection.find({"session_id": session_id}).to_list(100)
        
        # Convert ObjectIds to strings for JSON serialization
        if session.get("_id"):
            session["_id"] = str(session["_id"])
        
        for answer in answers:
            if answer.get("_id"):
                answer["_id"] = str(answer["_id"])
        
        return {
            "session": session,
            "answers": answers
        }
    
    @staticmethod
    async def get_stats() -> StatsOverview:
        """Get quiz statistics"""
        questions_collection = await get_collection("questions")
        categories_collection = await get_collection("categories")
        results_collection = await get_collection("quiz_results")
        
        total_questions = await questions_collection.count_documents({})
        total_categories = await categories_collection.count_documents({})
        total_attempts = await results_collection.count_documents({})
        
        # Calculate average score
        results = await results_collection.find().to_list(1000)
        average_score = sum(r["final_score"] for r in results) / len(results) if results else 0
        
        return StatsOverview(
            total_questions=total_questions,
            total_categories=total_categories,
            average_score=round(average_score, 2),
            total_attempts=total_attempts
        )
    
    @staticmethod
    async def get_leaderboard(limit: int = 10) -> List[LeaderboardEntry]:
        """Get top quiz results"""
        results_collection = await get_collection("quiz_results")
        
        results = await results_collection.find().sort("percentage", -1).limit(limit).to_list(limit)
        
        leaderboard = []
        for result in results:
            leaderboard.append(LeaderboardEntry(
                player_name=result["player_name"],
                score=result["final_score"],
                percentage=result["percentage"],
                time_taken=result["time_taken"],
                date=result["completed_at"]
            ))
        
        return leaderboard