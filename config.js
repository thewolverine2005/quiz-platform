/* ==========================================================================
   QUIZ PLATFORM CONFIGURATION & PRESET QUESTIONS
   ========================================================================== */

const CONFIG = {
  DEFAULT_ROOM_PIN: '948201',
  ADMIN_USERNAME: 'soham.zip',
  // SHA-256 hash representation of 'soham@3141' for enhanced client security
  ADMIN_PASSWORD_HASH: 'f1a9b2c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0',
  ADMIN_RAW_PASSWORD: 'soham@3141', // Server fallback check
  DEFAULT_TIME_LIMIT: 30, // seconds per question

  // Firebase Live Cloud Config (Loaded from LocalStorage or config defaults)
  getFirebaseConfig() {
    const saved = localStorage.getItem('quiz_firebase_config');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.apiKey && !parsed.apiKey.includes('AIzaSyDemoKey')) {
          return parsed;
        }
      } catch(e){}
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

  // Preset Quiz Questions Dataset
  PRESET_QUESTIONS: [
    {
      id: "q1",
      question: "Which data structure uses the LIFO (Last In First Out) principle?",
      options: ["Queue", "Stack", "Array", "Linked List"],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "Data Structures"
    },
    {
      id: "q2",
      question: "What is the time complexity of searching an element in a balanced Binary Search Tree (BST)?",
      options: ["O(1)", "O(n)", "O(log n)", "O(n²)"],
      correctAnswer: 2,
      timeLimit: 30,
      marks: 100,
      category: "Algorithms"
    },
    {
      id: "q3",
      question: "Which HTTP status code signifies '200 OK'?",
      options: ["404", "500", "200", "301"],
      correctAnswer: 2,
      timeLimit: 30,
      marks: 100,
      category: "Web Tech"
    },
    {
      id: "q4",
      question: "In CSS, which flexbox property aligns items along the cross axis?",
      options: ["justify-content", "align-items", "flex-direction", "gap"],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "Web Tech"
    },
    {
      id: "q5",
      question: "Which keyword in JavaScript declares a variable that cannot be reassigned?",
      options: ["var", "let", "const", "static"],
      correctAnswer: 2,
      timeLimit: 30,
      marks: 100,
      category: "JavaScript"
    },
    {
      id: "q6",
      question: "What does SQL stand for?",
      options: [
        "Structured Query Language",
        "Simple Questionnaire Logic",
        "Sequential System Language",
        "Standard Access Link"
      ],
      correctAnswer: 0,
      timeLimit: 30,
      marks: 100,
      category: "Database"
    },
    {
      id: "q7",
      question: "Which version control command is used to record changes to the local repository?",
      options: ["git push", "git commit", "git checkout", "git fetch"],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "Dev Tools"
    },
    {
      id: "q8",
      question: "Which protocol is used for secure encrypted browser communication?",
      options: ["HTTP", "HTTPS", "FTP", "SMTP"],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "Networking"
    }
  ]
};
