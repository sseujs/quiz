# Nepal PSC Quiz App - Backend Integration Contracts

## 1. API Contracts

### Base URL: `/api`

### 1.1 Categories Management
```
GET /api/categories
Response: { categories: [{ id, name, icon, questionCount }] }

POST /api/categories (Admin)
Body: { name, icon }
Response: { category: { id, name, icon, questionCount } }
```

### 1.2 Questions Management
```
GET /api/questions/random?count=50
Response: { 
  questions: [{ 
    id, category, question, options: [string], correctAnswer: number, explanation 
  }],
  sessionId: string
}

GET /api/questions/category/:categoryId?count=10
Response: { questions: [...] }

POST /api/questions (Admin)
Body: { category, question, options: [string], correctAnswer: number, explanation }
Response: { question: {...} }

GET /api/questions/:id
Response: { question: {...} }

PUT /api/questions/:id (Admin)
Body: { category, question, options, correctAnswer, explanation }
Response: { question: {...} }

DELETE /api/questions/:id (Admin)
Response: { success: true }
```

### 1.3 Quiz Sessions & Scoring
```
POST /api/quiz/start
Body: { playerName?: string }
Response: { 
  sessionId: string, 
  questions: [...], 
  startTime: timestamp,
  totalTimeMinutes: 45 
}

POST /api/quiz/answer
Body: { 
  sessionId: string, 
  questionIndex: number, 
  selectedAnswer: number,
  timeUsed?: number 
}
Response: { 
  correct: boolean, 
  currentScore: number,
  explanation: string 
}

POST /api/quiz/skip
Body: { sessionId: string, questionIndex: number }
Response: { success: true }

POST /api/quiz/submit
Body: { sessionId: string }
Response: { 
  finalScore: number,
  totalQuestions: number,
  correctAnswers: number,
  wrongAnswers: number,
  skippedQuestions: number,
  percentage: number,
  timeTaken: string,
  results: [{ questionIndex, correct, selectedAnswer, correctAnswer }]
}

GET /api/quiz/session/:sessionId
Response: { session: {...}, answers: [...] }
```

### 1.4 Statistics & Leaderboard
```
GET /api/stats/overview
Response: { 
  totalQuestions: number,
  totalCategories: number,
  averageScore: number,
  totalAttempts: number 
}

GET /api/leaderboard?limit=10
Response: { 
  leaderboard: [{ 
    playerName, score, percentage, timeTaken, date 
  }] 
}
```

## 2. Data Models

### 2.1 Category Model
```javascript
{
  _id: ObjectId,
  name: String, // "General Knowledge"
  icon: String, // "📚" 
  questionCount: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### 2.2 Question Model
```javascript
{
  _id: ObjectId,
  category: String, // "General Knowledge"
  categoryId: ObjectId, // Reference to Category
  question: String,
  options: [String], // Array of 4 options
  correctAnswer: Number, // Index 0-3
  explanation: String,
  difficulty: String, // "easy", "medium", "hard"
  createdAt: Date,
  updatedAt: Date
}
```

### 2.3 Quiz Session Model
```javascript
{
  _id: ObjectId,
  sessionId: String, // UUID
  playerName: String,
  questions: [ObjectId], // Array of question IDs
  startTime: Date,
  endTime: Date,
  totalTimeMinutes: Number, // 45
  status: String, // "active", "completed", "expired"
  createdAt: Date
}
```

### 2.4 Quiz Answer Model
```javascript
{
  _id: ObjectId,
  sessionId: String,
  questionIndex: Number,
  questionId: ObjectId,
  selectedAnswer: Number, // null if skipped
  correctAnswer: Number,
  isCorrect: Boolean,
  isSkipped: Boolean,
  timeUsed: Number, // seconds
  answeredAt: Date
}
```

### 2.5 Quiz Result Model
```javascript
{
  _id: ObjectId,
  sessionId: String,
  playerName: String,
  finalScore: Number,
  totalQuestions: Number,
  correctAnswers: Number,
  wrongAnswers: Number,
  skippedQuestions: Number,
  percentage: Number,
  timeTaken: String, // "23:45"
  completedAt: Date
}
```

## 3. Mock Data Migration

### 3.1 Current Mock Data in `/app/frontend/src/data/mock.js`
- **categories**: 10 predefined categories → Replace with API call to `/api/categories`
- **mockQuestions**: 20 sample questions → Replace with API call to `/api/questions/random`
- **generateRandomQuestions()**: Client-side generation → Replace with backend random selection
- **quizConfig**: Configuration → Move to backend environment variables

### 3.2 Frontend Changes Required
- Remove `import { categories, generateRandomQuestions, quizConfig }` dependencies
- Replace with API calls using axios
- Add session management for quiz state
- Update scoring logic to use backend calculations

## 4. Backend Implementation Plan

### 4.1 Database Setup
- MongoDB collections: categories, questions, quizSessions, quizAnswers, quizResults
- Seed database with initial Nepal PSC categories and sample questions
- Create indexes for performance (sessionId, category, createdAt)

### 4.2 Business Logic
- **Question Selection**: Random selection ensuring category distribution
- **Scoring System**: 2 marks per correct, -0.4 marks per wrong, 0 for skipped
- **Session Management**: 45-minute expiration, session cleanup
- **Answer Validation**: Prevent duplicate answers, validate session status

### 4.3 Security & Validation
- Input validation for all endpoints
- Session validation and expiration checks
- Rate limiting for quiz attempts
- Error handling and proper HTTP status codes

## 5. Integration Steps

### 5.1 Phase 1: Core Backend
1. Create MongoDB models and seed data
2. Implement categories and questions CRUD
3. Create quiz session management
4. Test basic CRUD operations

### 5.2 Phase 2: Quiz Logic
1. Implement quiz start/answer/skip/submit endpoints
2. Add scoring calculations and session tracking
3. Create results and statistics endpoints
4. Test complete quiz flow with backend

### 5.3 Phase 3: Frontend Integration
1. Replace mock data calls with API calls
2. Add session management to frontend
3. Update scoring display to use backend calculations
4. Add error handling and loading states
5. Test complete frontend-backend integration

## 6. Configuration

### 6.1 Environment Variables
```
MONGO_URL=mongodb://localhost:27017/nepal_psc_quiz
DB_NAME=nepal_psc_quiz
JWT_SECRET=your_jwt_secret_here
SESSION_TIMEOUT_MINUTES=45
QUIZ_QUESTIONS_PER_GAME=50
MARKS_PER_QUESTION=2
WRONG_ANSWER_PENALTY=0.4
```

## 7. Testing Strategy

### 7.1 Backend Testing
- Test all CRUD operations for categories and questions
- Test complete quiz flow: start → answer → skip → submit
- Test session management and expiration
- Test scoring calculations and edge cases
- Performance testing with multiple concurrent sessions

### 7.2 Integration Testing
- Test frontend-backend communication
- Test session persistence across page refreshes
- Test timer synchronization
- Test error scenarios (network issues, session expiry)
- Mobile responsiveness with backend data

This contract ensures a seamless migration from mock data to a fully functional backend system while maintaining all existing frontend functionality.