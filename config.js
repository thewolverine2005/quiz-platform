/* ==========================================================================
   IT QUIZZER PLATFORM CONFIGURATION & PRESET QUESTIONS
   ========================================================================== */

const CONFIG = {
  BRAND_NAME: 'IT QUIZZER',
  DEFAULT_ROOM_PIN: '948201',
  ADMIN_USERNAME: 'soham.zip',
  ADMIN_PASSWORD: 'soham@2005',
  DEFAULT_TIME_LIMIT: 30, // seconds per question

  // Speed Bonus Configuration (< 15 seconds)
  SPEED_BONUS_THRESHOLD_SEC: 15,
  SPEED_BONUS_BASE_POINTS: 50,
  SPEED_BONUS_MAX_POINTS: 100,

  // Creator & Platform Information & Social Handles
  CREATOR_INFO: {
    NAME: 'Soham',
    TITLE: 'Lead Developer & Creator of IT QUIZZER',
    DESCRIPTION: 'IT QUIZZER is a high-speed, real-time live event quiz competition engine built for Technical Fests, Orientations, Hackathons, and Coding Competitions with zero-latency cloud sync & automated anti-cheat monitoring.',
    AVATAR_IMAGE: 'images/creator_soham.jpg',
    INSTAGRAM_URL: 'https://instagram.com/soham.zip',
    LINKEDIN_URL: 'https://linkedin.com/in/soham-zip'
  },

  // Firebase Live Cloud Config (Loaded from LocalStorage or config defaults)
  getFirebaseConfig() {
    const saved = localStorage.getItem('quiz_firebase_config');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.apiKey && !parsed.apiKey.includes('AIzaSyDemoKey')) {
          return parsed;
        }
      } catch (e) { }
    }
    return this.FIREBASE_CONFIG;
  },

  setFirebaseConfig(cfg) {
    localStorage.setItem('quiz_firebase_config', JSON.stringify(cfg));
  },

  // Live Production Firebase Firestore & Auth Configuration (quiz-33607)
  FIREBASE_CONFIG: {
    apiKey: "AIzaSyDkIPhXt_3sbm0ZV5YvNJ3IcGbY1EK1HrQ",
    authDomain: "quiz-33607.firebaseapp.com",
    projectId: "quiz-33607",
    storageBucket: "quiz-33607.firebasestorage.app",
    messagingSenderId: "867825401133",
    appId: "1:867825401133:web:7f2e8254e84723fbafa7a4",
    measurementId: "G-4PHWHQ4S33"
  },

  // Official SKFGI Competition Questions Dataset (10 Questions)
  PRESET_QUESTIONS: [
    {
      id: "q1",
      question: "What year was our college (SKFGI) established?",
      options: ["2003", "1993", "2009", "1994"],
      correctAnswer: 2,
      timeLimit: 30,
      marks: 100,
      category: "COLLEGE TRIVIA",
      visual: "🏫",
      explanation: "SKFGI (Supreme Knowledge Foundation Group of Institutions) was established in the year 2009."
    },
    {
      id: "q2",
      question: "What is the official college code used in university form of SKFGI?",
      options: ["253", "275", "274", "265"],
      correctAnswer: 0,
      timeLimit: 30,
      marks: 100,
      category: "COLLEGE TRIVIA",
      visual: "📋",
      explanation: "The official MAKAUT university college code assigned to SKFGI is 253."
    },
    {
      id: "q3",
      question: "What is the name of our annual college fest?",
      options: ["Technovation", "Euphony", "Refreshko", "Odyssey"],
      correctAnswer: 2,
      timeLimit: 30,
      marks: 100,
      category: "CAMPUS LIFE",
      visual: "🎉",
      explanation: "Refreshko is the official annual cultural and tech fest of SKFGI."
    },
    {
      id: "q4",
      question: "What is the college’s motto/tagline?",
      options: [
        "Knowledge is the Supreme light",
        "Tomorrow, created Today",
        "Shine to Enkindle",
        "Pursuit of knowledge"
      ],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "COLLEGE TRIVIA",
      visual: "🌟",
      explanation: "The official slogan and tagline of SKFGI is 'Tomorrow, created Today'."
    },
    {
      id: "q5",
      question: "What is the seating capacity of the main auditorium?",
      options: ["252", "292", "294", "298"],
      correctAnswer: 0,
      timeLimit: 30,
      marks: 100,
      category: "CAMPUS INFRASTRUCTURE",
      visual: "🏛️",
      explanation: "The main auditorium of SKFGI features a total seating capacity of 252."
    },
    {
      id: "q6",
      question: "SKFGI is affiliated to which university?",
      options: ["Autonomous college", "MAKAUT", "CU", "None of the above"],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "ACADEMIC AFFILIATION",
      visual: "🎓",
      explanation: "SKFGI is affiliated with Maulana Abul Kalam Azad University of Technology (MAKAUT)."
    },
    {
      id: "q7",
      question: "The more you take, the more you leave behind. What am I?",
      options: ["Time", "Footsteps", "Echo", "Success"],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "LOGIC RIDDLES",
      visual: "👣",
      explanation: "Footsteps — as you take more steps forward, you leave more footprints behind."
    },
    {
      id: "q8",
      question: "Which is not a department at SKFGI?",
      options: ["Engineering", "Management", "Law", "Media and design"],
      correctAnswer: 2,
      timeLimit: 30,
      marks: 100,
      category: "ACADEMIC DEPARTMENTS",
      visual: "🏫",
      explanation: "Law is not a department offered at SKFGI."
    },
    {
      id: "q9",
      question: "A COLLEGE treasure hunt clue says: 'The more you take from me, the more you leave behind.' What does it commonly describe?",
      options: ["Time", "Knowledge", "Money", "Footsteps"],
      correctAnswer: 3,
      timeLimit: 30,
      marks: 100,
      category: "CAMPUS TREASURE HUNT",
      visual: "🗺️",
      explanation: "Footsteps is the classic treasure hunt riddle answer for steps taken along a path."
    },
    {
      id: "q10",
      question: "Four friends are solving a puzzle. A says the answer is 12, B says 15, C says 21, D says 18. Exactly one is correct. If the answer is divisible by 3 and greater than 16, which answer remains possible?",
      options: ["21", "18", "12", "15"],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "PUZZLE & REASONING",
      visual: "🧩",
      explanation: "Among the choices, numbers > 16 are 21 and 18. Since 18 matches B's guess and satisfies all problem conditions, 18 is the correct answer."
    }
  ]
};
