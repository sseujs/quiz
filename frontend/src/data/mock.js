// Mock data for Nepal PSC Quiz App

export const categories = [
  { id: 1, name: "General Knowledge", icon: "📚" },
  { id: 2, name: "Nepali Language & Literature", icon: "📝" },
  { id: 3, name: "English Language", icon: "🔤" },
  { id: 4, name: "Mathematics", icon: "🔢" },
  { id: 5, name: "Science & Technology", icon: "🔬" },
  { id: 6, name: "History of Nepal", icon: "🏛️" },
  { id: 7, name: "Geography of Nepal", icon: "🗺️" },
  { id: 8, name: "Civics & Constitution", icon: "⚖️" },
  { id: 9, name: "Economics", icon: "💰" },
  { id: 10, name: "Current Affairs", icon: "📰" }
];

export const mockQuestions = [
  // General Knowledge
  {
    id: 1,
    category: "General Knowledge",
    question: "What is the capital of Nepal?",
    options: ["Kathmandu", "Pokhara", "Lalitpur", "Bhaktapur"],
    correctAnswer: 0,
    explanation: "Kathmandu is the capital and largest city of Nepal."
  },
  {
    id: 2,
    category: "General Knowledge",
    question: "Which is the highest mountain in the world?",
    options: ["K2", "Kangchenjunga", "Mount Everest", "Lhotse"],
    correctAnswer: 2,
    explanation: "Mount Everest (Sagarmatha) is the highest mountain in the world at 8,848.86 meters."
  },
  // History of Nepal
  {
    id: 3,
    category: "History of Nepal",
    question: "Who is known as the founder of modern Nepal?",
    options: ["Jung Bahadur Rana", "Prithvi Narayan Shah", "Tribhuvan Shah", "Mahendra Shah"],
    correctAnswer: 1,
    explanation: "Prithvi Narayan Shah unified Nepal and is considered the founder of modern Nepal."
  },
  {
    id: 4,
    category: "History of Nepal",
    question: "In which year did Nepal become a republic?",
    options: ["2006", "2007", "2008", "2009"],
    correctAnswer: 2,
    explanation: "Nepal became a federal democratic republic on May 28, 2008."
  },
  // Geography of Nepal
  {
    id: 5,
    category: "Geography of Nepal",
    question: "How many provinces are there in Nepal?",
    options: ["5", "6", "7", "8"],
    correctAnswer: 2,
    explanation: "Nepal has 7 provinces according to the 2015 constitution."
  },
  {
    id: 6,
    category: "Geography of Nepal",
    question: "Which river is known as the Ganga of Nepal?",
    options: ["Koshi", "Gandaki", "Karnali", "Bagmati"],
    correctAnswer: 0,
    explanation: "The Koshi River is often called the 'Ganga of Nepal' due to its significance."
  },
  // Mathematics
  {
    id: 7,
    category: "Mathematics",
    question: "What is 15% of 200?",
    options: ["25", "30", "35", "40"],
    correctAnswer: 1,
    explanation: "15% of 200 = (15/100) × 200 = 30"
  },
  {
    id: 8,
    category: "Mathematics",
    question: "If x + 5 = 12, what is the value of x?",
    options: ["6", "7", "8", "9"],
    correctAnswer: 1,
    explanation: "x + 5 = 12, therefore x = 12 - 5 = 7"
  },
  // English Language
  {
    id: 9,
    category: "English Language",
    question: "Choose the correct spelling:",
    options: ["Definately", "Definitely", "Definitly", "Definetely"],
    correctAnswer: 1,
    explanation: "The correct spelling is 'Definitely'."
  },
  {
    id: 10,
    category: "English Language",
    question: "What is the synonym of 'Beautiful'?",
    options: ["Ugly", "Gorgeous", "Plain", "Simple"],
    correctAnswer: 1,
    explanation: "Gorgeous is a synonym for beautiful."
  },
  // Nepali Language
  {
    id: 11,
    category: "Nepali Language & Literature",
    question: "नेपालको राष्ट्रिय भाषा के हो?",
    options: ["हिन्दी", "नेपाली", "अंग्रेजी", "संस्कृत"],
    correctAnswer: 1,
    explanation: "नेपाली नेपालको राष्ट्रिय भाषा हो।"
  },
  {
    id: 12,
    category: "Nepali Language & Literature",
    question: "'आमा' उपन्यासका लेखक को हुन्?",
    options: ["लक्ष्मीप्रसाद देवकोटा", "बालकृष्ण सम", "ध्रुवचन्द्र गौतम", "रुद्रराज पाण्डे"],
    correctAnswer: 1,
    explanation: "बालकृष्ण सम 'आमा' उपन्यासका लेखक हुन्।"
  },
  // Science & Technology
  {
    id: 13,
    category: "Science & Technology",
    question: "What is the chemical symbol for Gold?",
    options: ["Go", "Gd", "Au", "Ag"],
    correctAnswer: 2,
    explanation: "Au is the chemical symbol for Gold (from Latin 'Aurum')."
  },
  {
    id: 14,
    category: "Science & Technology",
    question: "How many bones are there in an adult human body?",
    options: ["206", "208", "210", "212"],
    correctAnswer: 0,
    explanation: "An adult human body has 206 bones."
  },
  // Current Affairs
  {
    id: 15,
    category: "Current Affairs",
    question: "Who is the current President of Nepal (as of 2024)?",
    options: ["Ram Chandra Paudel", "Bidhya Devi Bhandari", "Pushpa Kamal Dahal", "Sher Bahadur Deuba"],
    correctAnswer: 0,
    explanation: "Ram Chandra Paudel is the current President of Nepal."
  },
  {
    id: 16,
    category: "Current Affairs",
    question: "Nepal is a member of which international organization?",
    options: ["NATO", "ASEAN", "SAARC", "EU"],
    correctAnswer: 2,
    explanation: "Nepal is a founding member of SAARC (South Asian Association for Regional Cooperation)."
  },
  // Economics
  {
    id: 17,
    category: "Economics",
    question: "What is the currency of Nepal?",
    options: ["Rupee", "Dollar", "Euro", "Yen"],
    correctAnswer: 0,
    explanation: "The Nepalese Rupee (NPR) is the currency of Nepal."
  },
  {
    id: 18,
    category: "Economics",
    question: "GDP stands for:",
    options: ["General Domestic Product", "Gross Domestic Product", "Government Development Program", "Global Development Policy"],
    correctAnswer: 1,
    explanation: "GDP stands for Gross Domestic Product."
  },
  // Civics & Constitution
  {
    id: 19,
    category: "Civics & Constitution",
    question: "When was Nepal's current constitution promulgated?",
    options: ["2013", "2014", "2015", "2016"],
    correctAnswer: 2,
    explanation: "Nepal's current constitution was promulgated on September 20, 2015."
  },
  {
    id: 20,
    category: "Civics & Constitution",
    question: "What type of government system does Nepal have?",
    options: ["Monarchy", "Federal Democratic Republic", "Unitary State", "Parliamentary Monarchy"],
    correctAnswer: 1,
    explanation: "Nepal is a Federal Democratic Republic."
  }
];

// Add more questions to reach at least 50 for each category
export const generateRandomQuestions = (count = 50) => {
  const allQuestions = [...mockQuestions];
  
  // Duplicate questions with variations to reach 50+
  const extendedQuestions = [];
  
  for (let i = 0; i < count; i++) {
    const randomIndex = Math.floor(Math.random() * allQuestions.length);
    const question = { ...allQuestions[randomIndex] };
    question.id = i + 1;
    extendedQuestions.push(question);
  }
  
  return extendedQuestions;
};

export const quizConfig = {
  questionsPerGame: 50,
  marksPerQuestion: 2,
  wrongAnswerPenalty: 0.4, // 20% of 2 marks
  totalTimeMinutes: 45 // 45 minutes total for all questions
};