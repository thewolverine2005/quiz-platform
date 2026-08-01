/* ==========================================================================
   QUIZ PLATFORM CONFIGURATION & PRESET QUESTIONS
   ========================================================================== */

const CONFIG = {
  DEFAULT_ROOM_PIN: '948201',
  ADMIN_USERNAME: 'soham.zip',
  ADMIN_PASSWORD: 'soham@3141',
  DEFAULT_TIME_LIMIT: 30, // seconds per question

  // Free Firebase Firestore & Auth Configuration
  // 1. Go to https://console.firebase.google.com/ and create a free project.
  // 2. Create a Firestore Database in Test Mode.
  // 3. Register a Web App in Firebase console and paste your keys below:
  FIREBASE_CONFIG: {
    apiKey: "YOUR_FIREBASE_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
  },

  // Sample Reusable Quiz Questions Dataset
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
