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

  // Official Preset Quiz Dataset — 35 Competition Questions across 4 Rounds
  PRESET_QUESTIONS: [
    // 🟢 ROUND 1 — TECH KICKSTART
    {
      id: "q1",
      question: "What does CPU stand for?",
      options: [
        "Central Processing Unit",
        "Computer Processing Unit",
        "Central Program Utility",
        "Computer Program Unit"
      ],
      correctAnswer: 0,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 1 — TECH KICKSTART",
      visual: "🖥️",
      explanation: "CPU (Central Processing Unit) is the primary hardware component that performs calculations and executes computer program instructions."
    },
    {
      id: "q2",
      question: "Which of the following is NOT an operating system?",
      options: ["Linux", "Windows", "Android", "Python"],
      correctAnswer: 3,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 1 — TECH KICKSTART",
      visual: "🐍",
      explanation: "Python is a high-level programming language, whereas Linux, Windows, and Android are Operating Systems."
    },
    {
      id: "q3",
      question: "Which programming language is famous for using the print() function to display output?",
      options: ["Python", "HTML", "CSS", "SQL"],
      correctAnswer: 0,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 1 — TECH KICKSTART",
      visual: "💻",
      explanation: "Python uses the built-in print() function to output text or computational results to the console."
    },
    {
      id: "q4",
      question: "Which language is primarily used to style the appearance of web pages?",
      options: ["C", "Python", "CSS", "SQL"],
      correctAnswer: 2,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 1 — TECH KICKSTART",
      visual: "🎨",
      explanation: "CSS (Cascading Style Sheets) is the core web standard used to style, layout, and visually design HTML web pages."
    },
    {
      id: "q5",
      question: "Which company developed the Android operating system?",
      options: ["Apple", "Google", "Microsoft", "Intel"],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 1 — TECH KICKSTART",
      visual: "📱",
      explanation: "Android was acquired and continuously developed by Google, becoming the world's most used mobile operating system."
    },
    {
      id: "q6",
      question: "What does RAM primarily provide to a computer?",
      options: [
        "Permanent file storage",
        "Temporary working memory",
        "Internet connectivity",
        "Virus protection"
      ],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 1 — TECH KICKSTART",
      visual: "⚡",
      explanation: "RAM (Random Access Memory) acts as volatile high-speed temporary memory to hold active data for running applications."
    },
    {
      id: "q7",
      question: "Which data structure follows the principle 'First In, First Out' (FIFO)?",
      options: ["Stack", "Queue", "Tree", "Graph"],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 1 — TECH KICKSTART",
      visual: "🚶‍♂️🚶‍♀️",
      explanation: "A Queue operates on the First In, First Out (FIFO) principle, where the first added element is processed first."
    },
    {
      id: "q8",
      question: "What does SQL primarily help us do?",
      options: [
        "Design computer hardware",
        "Manage and query databases",
        "Create animations",
        "Protect against viruses"
      ],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 1 — TECH KICKSTART",
      visual: "🗄️",
      explanation: "SQL (Structured Query Language) is the standard language for querying, manipulating, and managing relational databases."
    },
    {
      id: "q9",
      question: "🎯 Which shortcut is commonly used to copy selected text or files?",
      options: ["Ctrl + X", "Ctrl + V", "Ctrl + C", "Ctrl + Z"],
      correctAnswer: 2,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 1 — TECH KICKSTART",
      visual: "📋",
      explanation: "Ctrl + C (or Cmd + C on macOS) is the standard universal keyboard shortcut to copy selected data to the clipboard."
    },

    // 🔵 ROUND 2 — CYBER SHIELD
    {
      id: "q10",
      question: "What does 'CIA' stand for in Cyber Security?",
      options: [
        "Confidentiality, Integrity, Availability",
        "Control, Internet, Access",
        "Confidential Internet Access",
        "Cyber Intelligence Agency"
      ],
      correctAnswer: 0,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 2 — CYBER SHIELD",
      visual: "🛡️",
      explanation: "The CIA Triad (Confidentiality, Integrity, Availability) forms the fundamental benchmark model for information security policies."
    },
    {
      id: "q11",
      question: "Which one is the strongest password?",
      options: ["12345678", "Password123", "Qwerty@123", "R!v9#Lm2$Xp7"],
      correctAnswer: 3,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 2 — CYBER SHIELD",
      visual: "🔐",
      explanation: "R!v9#Lm2$Xp7 contains a randomized mix of uppercase, lowercase, numbers, and special characters, offering high entropy."
    },
    {
      id: "q12",
      question: "What is Phishing?",
      options: [
        "Catching fish online",
        "A cyber attack to steal sensitive information",
        "Cleaning a computer",
        "Installing software"
      ],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 2 — CYBER SHIELD",
      visual: "🎣",
      explanation: "Phishing is a deceptive social engineering attack designed to trick individuals into revealing passwords or banking information."
    },
    {
      id: "q13",
      question: "Which protocol is used for secure websites?",
      options: ["HTTP", "HTTPS", "FTP", "SMTP"],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 2 — CYBER SHIELD",
      visual: "🔒",
      explanation: "HTTPS (Hypertext Transfer Protocol Secure) encrypts browser data using TLS/SSL to prevent eavesdropping."
    },
    {
      id: "q14",
      question: "What does VPN stand for?",
      options: [
        "Virtual Private Network",
        "Verified Public Network",
        "Virtual Protected Node",
        "Visual Private Net"
      ],
      correctAnswer: 0,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 2 — CYBER SHIELD",
      visual: "🌐",
      explanation: "VPN stands for Virtual Private Network, establishing an encrypted tunnel for web traffic while hiding IP addresses."
    },
    {
      id: "q15",
      question: "Which of the following is NOT malware?",
      options: ["Virus", "Worm", "Trojan", "Firewall"],
      correctAnswer: 3,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 2 — CYBER SHIELD",
      visual: "🧱",
      explanation: "A Firewall is a security device or software that protects systems by filtering unauthorized network traffic."
    },
    {
      id: "q16",
      question: "A mathematical rule or algorithm that converts plain text or data into a secret code so unauthorized persons cannot easily read it is called a:",
      options: ["Cipher", "Firewall", "Malware", "Phishing"],
      correctAnswer: 0,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 2 — CYBER SHIELD",
      visual: "🔑",
      explanation: "A Cipher is a cryptographic algorithm for performing encryption and decryption of data."
    },
    {
      id: "q17",
      question: "A cyber attack that uses voice calls to trick people into revealing sensitive information is called:",
      options: ["Phishing", "Smishing", "Vishing", "Malware"],
      correctAnswer: 2,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 2 — CYBER SHIELD",
      visual: "📞",
      explanation: "Vishing (Voice Phishing) uses phone calls or voice messages to impersonate trusted entities and steal private credentials."
    },
    {
      id: "q18",
      question: "🎯 You receive a message saying, 'Your bank account will be blocked today. Click this link immediately.' What is the safest action?",
      options: [
        "Click the link and verify",
        "Share the OTP if requested",
        "Ignore it and verify through the bank's official app/website",
        "Forward it to your friends"
      ],
      correctAnswer: 2,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 2 — CYBER SHIELD",
      visual: "⚠️",
      explanation: "Urgent threats requiring link clicks are classic phishing scams. Always verify independently through official bank channels."
    },

    // 🟣 ROUND 3 — AI, INTERNET & FUTURE TECH
    {
      id: "q19",
      question: "What does 'GPT' stand for in AI models like ChatGPT?",
      options: [
        "General Processing Technology",
        "Generative Pre-trained Transformer",
        "Global Program Text",
        "Graphical Performance Transfer"
      ],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 3 — AI & FUTURE TECH",
      visual: "🤖",
      explanation: "GPT stands for Generative Pre-trained Transformer, a neural network architecture optimized for language generation."
    },
    {
      id: "q20",
      question: "What is the full form of IoT?",
      options: [
        "Internet of Technology",
        "Internet of Things",
        "Information of Things",
        "Integration of Technology"
      ],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 3 — AI & FUTURE TECH",
      visual: "📡",
      explanation: "IoT stands for Internet of Things, referring to physical devices connected to the internet collecting and exchanging data."
    },
    {
      id: "q21",
      question: "Which technology allows computers to learn patterns from data?",
      options: ["HTML", "Machine Learning", "Bluetooth", "SQL"],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 3 — AI & FUTURE TECH",
      visual: "🧠",
      explanation: "Machine Learning is a branch of AI focused on building applications that learn from data and improve accuracy over time."
    },
    {
      id: "q22",
      question: "Which AI assistant was developed by OpenAI?",
      options: ["Siri", "Alexa", "ChatGPT", "Cortana"],
      correctAnswer: 2,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 3 — AI & FUTURE TECH",
      visual: "💬",
      explanation: "ChatGPT is a conversational artificial intelligence chatbot developed and launched by OpenAI."
    },
    {
      id: "q23",
      question: "Which of these is an example of AI being used in everyday life?",
      options: [
        "Netflix recommending movies",
        "USB transferring files",
        "HDMI displaying video",
        "Keyboard typing letters"
      ],
      correctAnswer: 0,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 3 — AI & FUTURE TECH",
      visual: "🎬",
      explanation: "Netflix utilizes machine learning recommendation algorithms to analyze viewing habits and suggest personalized movies."
    },
    {
      id: "q24",
      question: "Which of these is an example of Generative AI?",
      options: [
        "A calculator adding numbers",
        "An AI generating an image from a text prompt",
        "A keyboard typing letters",
        "A monitor displaying pixels"
      ],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 3 — AI & FUTURE TECH",
      visual: "🖼️",
      explanation: "Generative AI produces new original content (images, audio, code) based on user text prompts."
    },
    {
      id: "q25",
      question: "An AI model gives a confident but completely incorrect answer. What is this commonly called?",
      options: ["Phishing", "Hallucination", "Encryption", "Compilation"],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 3 — AI & FUTURE TECH",
      visual: "🌀",
      explanation: "AI Hallucination describes a scenario where an AI model generates false or unsubstantiated information presented as fact."
    },
    {
      id: "q26",
      question: "What does 'cloud computing' mean?",
      options: [
        "Storing/processing data using remote internet-based servers",
        "Storing files only on a pen drive",
        "A weather prediction system",
        "Increasing computer RAM"
      ],
      correctAnswer: 0,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 3 — AI & FUTURE TECH",
      visual: "☁️",
      explanation: "Cloud computing provides on-demand access to computing services including servers, storage, and databases over the internet."
    },
    {
      id: "q27",
      question: "🎯 Which technology is commonly used by self-driving vehicles to understand their surroundings?",
      options: ["Computer Vision", "Microsoft Word", "Bluetooth only", "HTML"],
      correctAnswer: 0,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 3 — AI & FUTURE TECH",
      visual: "🚗",
      explanation: "Computer Vision enables autonomous vehicles to analyze camera feeds and detect obstacles, lanes, and traffic signals."
    },

    // 🔴 ROUND 4 — TECH MASTERMIND
    {
      id: "q28",
      question: "What is the main purpose of encryption?",
      options: [
        "Make files larger",
        "Convert data into a form that unauthorized people cannot easily understand",
        "Increase internet speed",
        "Delete viruses"
      ],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 4 — TECH MASTERMIND",
      visual: "🔒",
      explanation: "Encryption converts readable data into ciphertext to protect confidentiality against unauthorized interception."
    },
    {
      id: "q29",
      question: "🔥 In Git, which command is commonly used to download a repository from a remote server for the first time?",
      options: ["git push", "git clone", "git merge", "git delete"],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 4 — TECH MASTERMIND",
      visual: "📦",
      explanation: "git clone creates a local copy of a target Git repository hosted on remote platforms like GitHub."
    },
    {
      id: "q30",
      question: "What does an IP address primarily identify?",
      options: [
        "A specific keyboard",
        "A device/interface on a network",
        "A computer's brand",
        "A user's password"
      ],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 4 — TECH MASTERMIND",
      visual: "🌐",
      explanation: "An IP address (Internet Protocol address) uniquely identifies a hardware interface on a computer network."
    },
    {
      id: "q31",
      question: "🔥 Which of the following is a NoSQL database?",
      options: ["MySQL", "PostgreSQL", "MongoDB", "Oracle Database"],
      correctAnswer: 2,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 4 — TECH MASTERMIND",
      visual: "🍃",
      explanation: "MongoDB is a leading non-relational document-based NoSQL database, whereas MySQL, PostgreSQL, and Oracle are relational."
    },
    {
      id: "q32",
      question: "Which of the following is the BEST description of an API?",
      options: [
        "A programming language",
        "A way for different software systems to communicate with each other",
        "A type of computer processor",
        "A cybersecurity virus"
      ],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 4 — TECH MASTERMIND",
      visual: "🔌",
      explanation: "An API (Application Programming Interface) allows distinct software applications to communicate and exchange data."
    },
    {
      id: "q33",
      question: "🔥 In machine learning, what is 'overfitting'?",
      options: [
        "A model performs well on training data but poorly on new/unseen data",
        "A model refuses to train",
        "A model has too little data",
        "A computer runs out of storage"
      ],
      correctAnswer: 0,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 4 — TECH MASTERMIND",
      visual: "📈",
      explanation: "Overfitting occurs when an ML algorithm memorizes training data noise, reducing generalization performance on test data."
    },
    {
      id: "q34",
      question: "🔥 Which data structure follows the principle of Last In, First Out (LIFO)?",
      options: ["Queue", "Stack", "Linked List", "Graph"],
      correctAnswer: 1,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 4 — TECH MASTERMIND",
      visual: "🥞",
      explanation: "A Stack follows the Last In, First Out (LIFO) principle, where the most recently added element is removed first."
    },
    {
      id: "q35",
      question: "🏆 GRAND FINALE: Which technology is primarily responsible for allowing ChatGPT-like systems to understand and generate human-like text?",
      options: [
        "Large Language Models (LLMs)",
        "Blockchain",
        "GPS",
        "Computer Graphics"
      ],
      correctAnswer: 0,
      timeLimit: 30,
      marks: 100,
      category: "ROUND 4 — TECH MASTERMIND",
      visual: "👑",
      explanation: "Large Language Models (LLMs) trained on massive text corpora enable modern generative AI to synthesize coherent human language."
    }
  ]
};
