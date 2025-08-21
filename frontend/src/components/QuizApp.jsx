import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { CheckCircle, XCircle, Clock, Trophy, PlayCircle, SkipForward, ArrowLeft, ArrowRight, List, Loader2 } from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const QuizApp = () => {
  const [gameState, setGameState] = useState('home'); // 'home', 'playing', 'result', 'review'
  const [categories, setCategories] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({}); // Changed to object with question index as key
  const [skippedQuestions, setSkippedQuestions] = useState(new Set());
  const [score, setScore] = useState(0);
  const [totalTimeLeft, setTotalTimeLeft] = useState(45 * 60); // 45 minutes in seconds
  const [showQuestionList, setShowQuestionList] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const { toast } = useToast();

  const quizConfig = {
    questionsPerGame: 50,
    marksPerQuestion: 2,
    wrongAnswerPenalty: 0.4,
    totalTimeMinutes: 45
  };

  // Fetch categories on component mount
  useEffect(() => {
    fetchCategories();
  }, []);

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

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API}/categories`);
      setCategories(response.data.categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast({
        title: "Error",
        description: "Failed to load categories",
        variant: "destructive"
      });
    }
  };

  const startQuiz = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(`${API}/quiz/start`, {
        player_name: playerName || 'Anonymous'
      });
      
      setSessionId(response.data.session_id);
      setQuestions(response.data.questions);
      setCurrentQuestion(0);
      setAnswers({});
      setSkippedQuestions(new Set());
      setScore(0);
      setTotalTimeLeft(response.data.total_time_minutes * 60);
      setGameState('playing');
      setShowQuestionList(false);
      
      toast({
        title: "Quiz Started!",
        description: `Good luck with your ${response.data.questions.length} questions!`
      });
    } catch (error) {
      console.error('Error starting quiz:', error);
      toast({
        title: "Error",
        description: "Failed to start quiz. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerSelect = async (answerIndex) => {
    if (answers[currentQuestion] || !sessionId) return;
    
    setIsLoading(true);
    try {
      const response = await axios.post(`${API}/quiz/answer`, {
        session_id: sessionId,
        question_index: currentQuestion,
        selected_answer: answerIndex
      });
      
      const question = questions[currentQuestion];
      const newAnswers = {
        ...answers,
        [currentQuestion]: {
          questionId: question.id,
          selectedAnswer: answerIndex,
          correctAnswer: question.correct_answer,
          isCorrect: response.data.correct,
          explanation: response.data.explanation
        }
      };
      
      setAnswers(newAnswers);
      setScore(response.data.current_score);
      
      // Remove from skipped if it was skipped before
      const newSkipped = new Set(skippedQuestions);
      newSkipped.delete(currentQuestion);
      setSkippedQuestions(newSkipped);
      
      toast({
        title: response.data.correct ? "Correct!" : "Wrong!",
        description: response.data.correct ? `+${quizConfig.marksPerQuestion} marks` : `-${quizConfig.wrongAnswerPenalty} marks`
      });
    } catch (error) {
      console.error('Error submitting answer:', error);
      toast({
        title: "Error",
        description: "Failed to submit answer",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkipQuestion = async () => {
    if (!sessionId) return;
    
    try {
      await axios.post(`${API}/quiz/skip`, {
        session_id: sessionId,
        question_index: currentQuestion
      });
      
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
      
      toast({
        title: "Question Skipped",
        description: "You can answer it later"
      });
    } catch (error) {
      console.error('Error skipping question:', error);
      toast({
        title: "Error",
        description: "Failed to skip question",
        variant: "destructive"
      });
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

  const handleTimeUp = async () => {
    if (!sessionId) return;
    
    try {
      const response = await axios.post(`${API}/quiz/submit`, {
        session_id: sessionId
      });
      
      setGameState('result');
      // Result data will be handled in the result view
    } catch (error) {
      console.error('Error submitting quiz on timeout:', error);
      toast({
        title: "Time Up!",
        description: "Quiz has been automatically submitted",
        variant: "destructive"
      });
      setGameState('result');
    }
  };

  const finishQuiz = async () => {
    if (!sessionId) {
      setGameState('result');
      return;
    }
    
    setIsLoading(true);
    try {
      const response = await axios.post(`${API}/quiz/submit`, {
        session_id: sessionId
      });
      
      // Store final results for display
      setScore(response.data.final_score);
      setGameState('result');
      
      toast({
        title: "Quiz Completed!",
        description: `Your final score: ${response.data.final_score.toFixed(1)} marks`
      });
    } catch (error) {
      console.error('Error submitting quiz:', error);
      toast({
        title: "Error",
        description: "Failed to submit quiz",
        variant: "destructive"
      });
      setGameState('result');
    } finally {
      setIsLoading(false);
    }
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
              
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="Enter your name (optional)"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-2 mt-4">
                {categories.map((category) => (
                  <Badge key={category.id || category.name} variant="outline" className="p-2 text-xs">
                    {category.icon} {category.name}
                  </Badge>
                ))}
              </div>
              
              <Button 
                onClick={startQuiz}
                disabled={isLoading}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 mt-6"
                size="lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Starting Quiz...
                  </>
                ) : (
                  <>
                    <PlayCircle className="w-5 h-5 mr-2" />
                    Start Quiz
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (gameState === 'playing') {
    const question = questions[currentQuestion];
    const answeredCount = Object.keys(answers).length;
    const skippedCount = skippedQuestions.size;
    const progressPercentage = ((answeredCount + skippedCount) / questions.length) * 100;
    const currentAnswer = answers[currentQuestion];
    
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
              <span className={`font-bold ${totalTimeLeft <= 300 ? 'text-red-500' : 'text-blue-500'}`}>
                {formatTime(totalTimeLeft)}
              </span>
            </div>
            <Badge className="bg-green-500">
              Score: {score.toFixed(1)}
            </Badge>
          </div>
          
          {/* Progress */}
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Progress: {answeredCount + skippedCount}/{questions.length}</span>
              <button 
                onClick={() => setShowQuestionList(!showQuestionList)}
                className="text-blue-500 font-medium"
              >
                <List className="w-4 h-4 inline mr-1" />
                Questions
              </button>
            </div>
            <Progress value={progressPercentage} className="mb-2" />
            <div className="flex justify-between text-xs text-gray-500">
              <span>Answered: {answeredCount}</span>
              <span>Skipped: {skippedCount}</span>
            </div>
          </div>
          
          {/* Question List Modal */}
          {showQuestionList && (
            <Card className="mb-4 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg">Questions Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-2 max-h-40 overflow-y-auto">
                  {questions.map((_, index) => {
                    const status = getQuestionStatus(index);
                    let buttonStyle = 'bg-gray-200 text-gray-600';
                    
                    if (status === 'answered') buttonStyle = 'bg-green-500 text-white';
                    else if (status === 'skipped') buttonStyle = 'bg-yellow-500 text-white';
                    else if (index === currentQuestion) buttonStyle = 'bg-blue-500 text-white';
                    
                    return (
                      <button
                        key={index}
                        onClick={() => goToQuestion(index)}
                        className={`p-2 rounded font-medium text-sm ${buttonStyle}`}
                      >
                        {index + 1}
                      </button>
                    );
                  })}
                </div>
                <Button
                  onClick={() => setShowQuestionList(false)}
                  className="w-full mt-3"
                  variant="outline"
                >
                  Close
                </Button>
              </CardContent>
            </Card>
          )}
          
          {/* Question Card */}
          <Card className="shadow-lg mb-4">
            <CardHeader>
              <div className="flex justify-between items-center mb-2">
                <Badge variant="outline" className="w-fit">
                  {question.category}
                </Badge>
                {currentAnswer && (
                  <Badge className="bg-green-500">
                    ✓ Answered
                  </Badge>
                )}
              </div>
              <CardTitle className="text-lg leading-tight">
                {question.question}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {question.options.map((option, index) => {
                let buttonStyle = 'bg-white border-gray-200 hover:border-blue-300';
                const currentAnswer = answers[currentQuestion];
                
                if (currentAnswer) {
                  if (index === currentAnswer.correctAnswer) {
                    buttonStyle = 'bg-green-500 text-white border-green-500';
                  } else if (currentAnswer.selectedAnswer === index) {
                    buttonStyle = 'bg-red-500 text-white border-red-500';
                  } else {
                    buttonStyle = 'bg-gray-100 border-gray-200';
                  }
                }
                
                return (
                  <Button
                    key={index}
                    onClick={() => handleAnswerSelect(index)}
                    disabled={currentAnswer !== undefined || isLoading}
                    className={`w-full p-4 h-auto text-left justify-start border-2 transition-all ${buttonStyle}`}
                    variant="outline"
                  >
                    {isLoading && !currentAnswer ? (
                      <Loader2 className="w-4 h-4 mr-3 animate-spin" />
                    ) : (
                      <span className="font-medium mr-3">
                        {String.fromCharCode(65 + index)}.
                      </span>
                    )}
                    {option}
                    {currentAnswer && index === currentAnswer.correctAnswer && (
                      <CheckCircle className="w-5 h-5 ml-auto text-white" />
                    )}
                    {currentAnswer && currentAnswer.selectedAnswer === index && currentAnswer.selectedAnswer !== currentAnswer.correctAnswer && (
                      <XCircle className="w-5 h-5 ml-auto text-white" />
                    )}
                  </Button>
                );
              })}
              
              {answers[currentQuestion] && answers[currentQuestion].explanation && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                  <p className="text-sm text-blue-800 font-medium">Explanation:</p>
                  <p className="text-sm text-blue-700 mt-1">{answers[currentQuestion].explanation}</p>
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Navigation */}
          <div className="flex space-x-2">
            <Button
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              variant="outline"
              className="flex-1"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>
            
            {!answers[currentQuestion] && (
              <Button
                onClick={handleSkipQuestion}
                variant="outline"
                className="flex-1"
                disabled={isLoading}
              >
                <SkipForward className="w-4 h-4 mr-2" />
                Skip
              </Button>
            )}
            
            <Button
              onClick={handleNext}
              disabled={currentQuestion === questions.length - 1}
              variant="outline"
              className="flex-1"
            >
              Next
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
          
          {/* Finish Quiz Button */}
          <Button
            onClick={finishQuiz}
            disabled={isLoading}
            className="w-full mt-4 bg-green-500 hover:bg-green-600 text-white"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              'Finish Quiz'
            )}
          </Button>
        </div>
      </div>
    );
  }

  if (gameState === 'review') {
    const unansweredQuestions = [];
    for (let i = 0; i < questions.length; i++) {
      if (!answers[i]) {
        unansweredQuestions.push(i + 1);
      }
    }
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-md mx-auto pt-8">
          <Card className="text-center shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-gray-800">
                Review Your Answers
              </CardTitle>
              <p className="text-gray-600">
                Time Remaining: {formatTime(totalTimeLeft)}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <h3 className="font-semibold text-yellow-800 mb-2">
                  Unanswered Questions: {unansweredQuestions.length}
                </h3>
                {unansweredQuestions.length > 0 && (
                  <p className="text-sm text-yellow-700">
                    Questions: {unansweredQuestions.join(', ')}
                  </p>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <div className="text-2xl font-bold text-green-600">
                    {Object.keys(answers).length}
                  </div>
                  <div className="text-sm text-green-600">Answered</div>
                </div>
                
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="text-2xl font-bold text-blue-600">
                    {score.toFixed(1)}
                  </div>
                  <div className="text-sm text-blue-600">Current Score</div>
                </div>
              </div>
              
              <div className="space-y-2">
                <Button 
                  onClick={() => setGameState('playing')}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white"
                >
                  Continue Quiz
                </Button>
                <Button 
                  onClick={finishQuiz}
                  variant="outline"
                  className="w-full"
                >
                  Submit Quiz
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (gameState === 'result') {
    const totalPossibleMarks = Object.keys(answers).length * quizConfig.marksPerQuestion;
    const percentage = totalPossibleMarks > 0 ? Math.max(0, (score / totalPossibleMarks) * 100) : 0;
    const correctAnswers = Object.values(answers).filter(a => a.isCorrect).length;
    const wrongAnswers = Object.values(answers).filter(a => !a.isCorrect).length;
    const unansweredCount = questions.length - Object.keys(answers).length;
    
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
                <div className="text-blue-100">out of {questions.length * quizConfig.marksPerQuestion} marks</div>
                <div className="text-lg mt-2">{percentage.toFixed(1)}% Score</div>
              </div>
              
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                  <div className="flex items-center justify-center mb-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  </div>
                  <div className="text-lg font-bold text-green-600">{correctAnswers}</div>
                  <div className="text-xs text-green-600">Correct</div>
                </div>
                
                <div className="bg-red-50 p-3 rounded-lg border border-red-200">
                  <div className="flex items-center justify-center mb-2">
                    <XCircle className="w-5 h-5 text-red-500" />
                  </div>
                  <div className="text-lg font-bold text-red-600">{wrongAnswers}</div>
                  <div className="text-xs text-red-600">Wrong</div>
                </div>
                
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-center mb-2">
                    <SkipForward className="w-5 h-5 text-gray-500" />
                  </div>
                  <div className="text-lg font-bold text-gray-600">{unansweredCount}</div>
                  <div className="text-xs text-gray-600">Skipped</div>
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