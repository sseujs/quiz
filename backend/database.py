from motor.motor_asyncio import AsyncIOMotorClient
import os
from typing import List
import logging

logger = logging.getLogger(__name__)

class Database:
    client: AsyncIOMotorClient = None

db = Database()

async def get_database():
    return db.client[os.environ['DB_NAME']]

async def connect_to_mongo():
    """Create database connection"""
    mongo_url = os.environ['MONGO_URL']
    db.client = AsyncIOMotorClient(mongo_url)
    logger.info("Connected to MongoDB")

async def close_mongo_connection():
    """Close database connection"""
    db.client.close()
    logger.info("Disconnected from MongoDB")

# Database collections helper
async def get_collection(collection_name: str):
    database = await get_database()
    return database[collection_name]

# Seed initial data
async def seed_categories():
    """Seed initial Nepal PSC categories"""
    categories_collection = await get_collection("categories")
    
    # Check if categories already exist
    existing_count = await categories_collection.count_documents({})
    if existing_count > 0:
        logger.info("Categories already seeded")
        return
    
    initial_categories = [
        {"name": "General Knowledge", "icon": "📚", "question_count": 0},
        {"name": "Nepali Language & Literature", "icon": "📝", "question_count": 0},
        {"name": "English Language", "icon": "🔤", "question_count": 0},
        {"name": "Mathematics", "icon": "🔢", "question_count": 0},
        {"name": "Science & Technology", "icon": "🔬", "question_count": 0},
        {"name": "History of Nepal", "icon": "🏛️", "question_count": 0},
        {"name": "Geography of Nepal", "icon": "🗺️", "question_count": 0},
        {"name": "Civics & Constitution", "icon": "⚖️", "question_count": 0},
        {"name": "Economics", "icon": "💰", "question_count": 0},
        {"name": "Current Affairs", "icon": "📰", "question_count": 0}
    ]
    
    await categories_collection.insert_many(initial_categories)
    logger.info(f"Seeded {len(initial_categories)} categories")

async def seed_sample_questions():
    """Seed sample Nepal PSC questions"""
    questions_collection = await get_collection("questions")
    categories_collection = await get_collection("categories")
    
    # Check if questions already exist
    existing_count = await questions_collection.count_documents({})
    if existing_count > 0:
        logger.info("Questions already seeded")
        return
    
    sample_questions = [
        # General Knowledge
        {
            "category": "General Knowledge",
            "question": "What is the capital of Nepal?",
            "options": ["Kathmandu", "Pokhara", "Lalitpur", "Bhaktapur"],
            "correct_answer": 0,
            "explanation": "Kathmandu is the capital and largest city of Nepal.",
            "difficulty": "easy"
        },
        {
            "category": "General Knowledge",
            "question": "Which is the highest mountain in the world?",
            "options": ["K2", "Kangchenjunga", "Mount Everest", "Lhotse"],
            "correct_answer": 2,
            "explanation": "Mount Everest (Sagarmatha) is the highest mountain in the world at 8,848.86 meters.",
            "difficulty": "easy"
        },
        {
            "category": "General Knowledge",
            "question": "What is the national flower of Nepal?",
            "options": ["Rose", "Rhododendron", "Lotus", "Sunflower"],
            "correct_answer": 1,
            "explanation": "Rhododendron is the national flower of Nepal.",
            "difficulty": "medium"
        },
        {
            "category": "General Knowledge",
            "question": "Which river is called the 'Sorrow of Nepal'?",
            "options": ["Koshi", "Gandaki", "Karnali", "Bagmati"],
            "correct_answer": 0,
            "explanation": "Koshi river is called the 'Sorrow of Nepal' due to frequent floods.",
            "difficulty": "medium"
        },
        {
            "category": "General Knowledge",
            "question": "What is the currency of Nepal?",
            "options": ["Rupiah", "Rupee", "Dollar", "Taka"],
            "correct_answer": 1,
            "explanation": "Nepalese Rupee (NPR) is the official currency of Nepal.",
            "difficulty": "easy"
        },
        
        # History of Nepal
        {
            "category": "History of Nepal",
            "question": "Who is known as the founder of modern Nepal?",
            "options": ["Jung Bahadur Rana", "Prithvi Narayan Shah", "Tribhuvan Shah", "Mahendra Shah"],
            "correct_answer": 1,
            "explanation": "Prithvi Narayan Shah unified Nepal and is considered the founder of modern Nepal.",
            "difficulty": "medium"
        },
        {
            "category": "History of Nepal",
            "question": "In which year did Nepal become a republic?",
            "options": ["2006", "2007", "2008", "2009"],
            "correct_answer": 2,
            "explanation": "Nepal became a federal democratic republic on May 28, 2008.",
            "difficulty": "medium"
        },
        {
            "category": "History of Nepal",
            "question": "When did the Rana regime end in Nepal?",
            "options": ["1950", "1951", "1952", "1953"],
            "correct_answer": 1,
            "explanation": "The Rana regime ended in 1951 with the restoration of King Tribhuvan.",
            "difficulty": "hard"
        },
        {
            "category": "History of Nepal",
            "question": "Who was the first Prime Minister of Nepal?",
            "options": ["Bishweshwar Prasad Koirala", "Matrika Prasad Koirala", "Mohan Shamser", "Padma Shamser"],
            "correct_answer": 1,
            "explanation": "Matrika Prasad Koirala was the first elected Prime Minister of Nepal.",
            "difficulty": "hard"
        },
        
        # Geography of Nepal
        {
            "category": "Geography of Nepal",
            "question": "How many provinces are there in Nepal?",
            "options": ["5", "6", "7", "8"],
            "correct_answer": 2,
            "explanation": "Nepal has 7 provinces according to the 2015 constitution.",
            "difficulty": "easy"
        },
        {
            "category": "Geography of Nepal",
            "question": "Which is the largest district of Nepal by area?",
            "options": ["Dolpa", "Mustang", "Humla", "Bajura"],
            "correct_answer": 0,
            "explanation": "Dolpa is the largest district of Nepal by area.",
            "difficulty": "medium"
        },
        {
            "category": "Geography of Nepal",
            "question": "Mount Everest lies in which district of Nepal?",
            "options": ["Taplejung", "Sankhuwasabha", "Solukhumbu", "Dolakha"],
            "correct_answer": 2,
            "explanation": "Mount Everest lies in Solukhumbu district of Nepal.",
            "difficulty": "medium"
        },
        
        # Mathematics
        {
            "category": "Mathematics",
            "question": "What is 15% of 200?",
            "options": ["25", "30", "35", "40"],
            "correct_answer": 1,
            "explanation": "15% of 200 = (15/100) × 200 = 30",
            "difficulty": "easy"
        },
        {
            "category": "Mathematics",
            "question": "If x + 5 = 12, what is the value of x?",
            "options": ["6", "7", "8", "9"],
            "correct_answer": 1,
            "explanation": "x + 5 = 12, therefore x = 12 - 5 = 7",
            "difficulty": "easy"
        },
        {
            "category": "Mathematics",
            "question": "What is the square root of 144?",
            "options": ["11", "12", "13", "14"],
            "correct_answer": 1,
            "explanation": "√144 = 12 because 12 × 12 = 144",
            "difficulty": "easy"
        },
        
        # English Language
        {
            "category": "English Language",
            "question": "Choose the correct spelling:",
            "options": ["Definately", "Definitely", "Definitly", "Definetely"],
            "correct_answer": 1,
            "explanation": "The correct spelling is 'Definitely'.",
            "difficulty": "medium"
        },
        {
            "category": "English Language",
            "question": "What is the synonym of 'Beautiful'?",
            "options": ["Ugly", "Gorgeous", "Plain", "Simple"],
            "correct_answer": 1,
            "explanation": "Gorgeous is a synonym for beautiful.",
            "difficulty": "easy"
        },
        
        # Nepali Language
        {
            "category": "Nepali Language & Literature",
            "question": "नेपालको राष्ट्रिय भाषा के हो?",
            "options": ["हिन्दी", "नेपाली", "अंग्रेजी", "संस्कृत"],
            "correct_answer": 1,
            "explanation": "नेपाली नेपालको राष्ट्रिय भाषा हो।",
            "difficulty": "easy"
        },
        {
            "category": "Nepali Language & Literature",
            "question": "'आमा' उपन्यासका लेखक को हुन्?",
            "options": ["लक्ष्मीप्रसाद देवकोटा", "बालकृष्ण सम", "ध्रुवचन्द्र गौतम", "रुद्रराज पाण्डे"],
            "correct_answer": 1,
            "explanation": "बालकृष्ण सम 'आमा' उपन्यासका लेखक हुन्।",
            "difficulty": "medium"
        },
        
        # Science & Technology
        {
            "category": "Science & Technology",
            "question": "What is the chemical symbol for Gold?",
            "options": ["Go", "Gd", "Au", "Ag"],
            "correct_answer": 2,
            "explanation": "Au is the chemical symbol for Gold (from Latin 'Aurum').",
            "difficulty": "medium"
        },
        {
            "category": "Science & Technology",
            "question": "How many bones are there in an adult human body?",
            "options": ["206", "208", "210", "212"],
            "correct_answer": 0,
            "explanation": "An adult human body has 206 bones.",
            "difficulty": "medium"
        }
    ]
    
    # Insert questions and update category counts
    from models import Question
    import uuid
    
    # Convert to Question objects to ensure proper UUID generation
    question_objects = []
    for q_data in sample_questions:
        question = Question(**q_data)
        question_objects.append(question.dict())
    
    await questions_collection.insert_many(question_objects)
    
    # Update category question counts
    for category_name in set(q["category"] for q in sample_questions):
        question_count = len([q for q in sample_questions if q["category"] == category_name])
        await categories_collection.update_one(
            {"name": category_name},
            {"$inc": {"question_count": question_count}}
        )
    
    logger.info(f"Seeded {len(sample_questions)} sample questions")