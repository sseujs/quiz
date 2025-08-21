import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { CheckCircle, XCircle, Clock, Trophy, PlayCircle, SkipForward, ArrowLeft, ArrowRight, List } from 'lucide-react';
import { categories, generateRandomQuestions, quizConfig } from '../data/mock';

const QuizApp = () => {
  const [gameState, setGameState] = useState('home'); // 'home', 'playing', 'result', 'review'
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({}); // Changed to object with question index as key
  const [skippedQuestions, setSkippedQuestions] = useState(new Set());
  const [score, setScore] = useState(0);
  const [totalTimeLeft, setTotalTimeLeft] = useState(quizConfig.totalTimeMinutes * 60); // Total time in seconds
  const [showQuestionList, setShowQuestionList] = useState(false);

  // Total timer effect
  useEffect(() => {
    let timer;
    if (gameState === 'playing' && totalTimeLeft > 0) {
      timer = setTimeout(() => setTotalTimeLeft(totalTimeLeft - 1), 1000);
    } else if (totalTimeLeft === 0 && gameState === 'playing') {
      handleTimeUp();
    }
    return () => clearTimeout(timer);
  }, [totalTimeLeft, gameState]);

  const startQuiz = () => {
    const randomQuestions = generateRandomQuestions(quizConfig.questionsPerGame);
    setQuestions(randomQuestions);
    setCurrentQuestion(0);
    setAnswers({});
    setSkippedQuestions(new Set());
    setScore(0);
    setTotalTimeLeft(quizConfig.totalTimeMinutes * 60);
    setGameState('playing');
    setShowQuestionList(false);
  };

  const handleAnswerSelect = (answerIndex) => {
    const question = questions[currentQuestion];
    const isCorrect = answerIndex === question.correctAnswer;
    
    const newAnswers = {
      ...answers,
      [currentQuestion]: {
        questionId: question.id,
        selectedAnswer: answerIndex,
        correctAnswer: question.correctAnswer,
        isCorrect
      }
    };
    
    setAnswers(newAnswers);
    
    // Remove from skipped if it was skipped before
    const newSkipped = new Set(skippedQuestions);
    newSkipped.delete(currentQuestion);
    setSkippedQuestions(newSkipped);
    
    // Update score
    calculateScore(newAnswers);
  };

  const calculateScore = (currentAnswers) => {
    let newScore = 0;
    Object.values(currentAnswers).forEach(answer => {
      if (answer.isCorrect) {
        newScore += quizConfig.marksPerQuestion;
      } else {
        newScore -= quizConfig.wrongAnswerPenalty;
      }
    });
    setScore(newScore);
  };

  const handleSkipQuestion = () => {
    const newSkipped = new Set(skippedQuestions);
    newSkipped.add(currentQuestion);
    setSkippedQuestions(newSkipped);
    
    // Find next unanswered question
    const nextQuestion = findNextQuestion();
    if (nextQuestion !== -1) {
      setCurrentQuestion(nextQuestion);
    } else {
      // All questions answered or skipped, go to review
      setGameState('review');
    }
  };

  const findNextQuestion = () => {
    for (let i = currentQuestion + 1; i < questions.length; i++) {
      if (!answers[i] && !skippedQuestions.has(i)) {
        return i;
      }
    }
    
    // If no unanswered questions ahead, find first unanswered from beginning
    for (let i = 0; i < currentQuestion; i++) {
      if (!answers[i] && !skippedQuestions.has(i)) {
        return i;
      }
    }
    
    return -1; // All questions processed
  };

  const handleTimeUp = () => {
    setGameState('result');
  };

  const goToQuestion = (questionIndex) => {
    setCurrentQuestion(questionIndex);
    setShowQuestionList(false);
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const finishQuiz = () => {
    setGameState('result');
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getQuestionStatus = (index) => {
    if (answers[index]) return 'answered';
    if (skippedQuestions.has(index)) return 'skipped';
    return 'unanswered';
  };

  if (gameState === 'home') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-md mx-auto pt-8">
          <Card className="text-center shadow-lg">
            <CardHeader>
              <div className="mx-auto mb-4 w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-800">
                Nepal PSC Quiz
              </CardTitle>
              <p className="text-gray-600 mt-2">
                Test your knowledge for Nepal's Public Service Commission
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-blue-800 mb-2">Quiz Rules:</h3>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• 50 questions from 10 categories</li>
                  <li>• 2 marks per correct answer</li>
                  <li>• 20% penalty for wrong answers</li>
                  <li>• 45 minutes total time</li>
                  <li>• Skip questions and answer later</li>
                </ul>
              </div>
              
              <div className="grid grid-cols-2 gap-2 mt-4">
                {categories.map((category) => (
                  <Badge key={category.id} variant="outline" className="p-2 text-xs">
                    {category.name}
                  </Badge>
                ))}
              </div>
              
              <Button 
                onClick={startQuiz}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 mt-6"
                size="lg"
              >
                <PlayCircle className="w-5 h-5 mr-2" />
                Start Quiz
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (gameState === 'playing') {
    const question = questions[currentQuestion];
    const progressPercentage = ((currentQuestion + 1) / questions.length) * 100;
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-md mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-4">
            <Badge variant="outline" className="bg-white">
              Q {currentQuestion + 1}/{questions.length}
            </Badge>
            <div className="flex items-center space-x-2 bg-white px-3 py-1 rounded-full">
              <Clock className="w-4 h-4 text-blue-500" />
              <span className={`font-bold ${timeLeft <= 10 ? 'text-red-500' : 'text-blue-500'}`}>
                {timeLeft}s
              </span>
            </div>
            <Badge className="bg-green-500">
              Score: {score.toFixed(1)}
            </Badge>
          </div>
          
          {/* Progress */}
          <Progress value={progressPercentage} className="mb-6" />
          
          {/* Question Card */}
          <Card className="shadow-lg">
            <CardHeader>
              <Badge variant="outline" className="w-fit mb-2">
                {question.category}
              </Badge>
              <CardTitle className="text-lg leading-tight">
                {question.question}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {question.options.map((option, index) => (
                <Button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  disabled={selectedAnswer !== null}
                  className={`w-full p-4 h-auto text-left justify-start border-2 transition-all ${getOptionStyle(index)}`}
                  variant="outline"
                >
                  <span className="font-medium mr-3">
                    {String.fromCharCode(65 + index)}.
                  </span>
                  {option}
                  {showExplanation && index === question.correctAnswer && (
                    <CheckCircle className="w-5 h-5 ml-auto text-white" />
                  )}
                  {showExplanation && selectedAnswer === index && selectedAnswer !== question.correctAnswer && (
                    <XCircle className="w-5 h-5 ml-auto text-white" />
                  )}
                </Button>
              ))}
              
              {showExplanation && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                  <p className="text-sm text-blue-800 font-medium">Explanation:</p>
                  <p className="text-sm text-blue-700 mt-1">{question.explanation}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (gameState === 'result') {
    const totalPossibleMarks = questions.length * quizConfig.marksPerQuestion;
    const percentage = Math.max(0, (score / totalPossibleMarks) * 100);
    const correctAnswers = answers.filter(a => a.isCorrect).length;
    const wrongAnswers = answers.filter(a => !a.isCorrect).length;
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-md mx-auto pt-8">
          <Card className="text-center shadow-lg">
            <CardHeader>
              <div className="mx-auto mb-4 w-20 h-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <Trophy className="w-10 h-10 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-800">
                Quiz Completed!
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-lg">
                <div className="text-3xl font-bold">{score.toFixed(1)}</div>
                <div className="text-blue-100">out of {totalPossibleMarks} marks</div>
                <div className="text-lg mt-2">{percentage.toFixed(1)}% Score</div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <div className="flex items-center justify-center mb-2">
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  </div>
                  <div className="text-2xl font-bold text-green-600">{correctAnswers}</div>
                  <div className="text-sm text-green-600">Correct</div>
                </div>
                
                <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                  <div className="flex items-center justify-center mb-2">
                    <XCircle className="w-6 h-6 text-red-500" />
                  </div>
                  <div className="text-2xl font-bold text-red-600">{wrongAnswers}</div>
                  <div className="text-sm text-red-600">Wrong</div>
                </div>
              </div>
              
              <Button 
                onClick={() => setGameState('home')}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3"
                size="lg"
              >
                <PlayCircle className="w-5 h-5 mr-2" />
                Play Again
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
};

export default QuizApp;