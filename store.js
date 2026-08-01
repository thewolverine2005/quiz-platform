/* ==========================================================================
   REAL-TIME DATA STORE ENGINE - FIREBASE CLOUD + LOCAL SYNC (500+ STUDENTS SCALE)
   ========================================================================== */

class QuizStore {
  constructor() {
    this.channel = new BroadcastChannel('quiz_platform_sync');
    this.listeners = [];
    this.isFirebaseReady = false;
    this.db = null;

    this.state = this.loadInitialState();

    // Cross-tab broadcast listener for offline testing
    this.channel.onmessage = (event) => {
      if (event.data && event.data.type === 'STATE_UPDATE') {
        this.state = event.data.state;
        this.saveToLocalStorage(this.state);
        this.notifyListeners();
      }
    };

    window.addEventListener('storage', (e) => {
      if (e.key === 'quiz_platform_state' && e.newValue) {
        try {
          this.state = JSON.parse(e.newValue);
          this.notifyListeners();
        } catch (err) {
          console.error("Failed to parse storage sync", err);
        }
      }
    });

    // Initialize Firebase Firestore Cloud Connection
    this.initFirebase();
  }

  loadInitialState() {
    const saved = localStorage.getItem('quiz_platform_state');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return {
      pin: CONFIG.DEFAULT_ROOM_PIN,
      status: 'LOBBY',
      currentQuestionIndex: 0,
      questionStartTime: null,
      questions: CONFIG.PRESET_QUESTIONS,
      participants: {}
    };
  }

  saveToLocalStorage(state) {
    localStorage.setItem('quiz_platform_state', JSON.stringify(state));
  }

  initFirebase() {
    if (typeof firebase !== 'undefined' && firebase.apps) {
      try {
        const fbConfig = CONFIG.getFirebaseConfig();
        if (fbConfig && fbConfig.apiKey && !fbConfig.apiKey.includes('YOUR_FIREBASE_API_KEY')) {
          if (!firebase.apps.length) {
            firebase.initializeApp(fbConfig);
          }
          this.db = firebase.firestore();
          this.isFirebaseReady = true;

          console.log("🔥 Firebase Live Cloud Synced for Room:", CONFIG.DEFAULT_ROOM_PIN);

          // 1. Listen to Room Metadata & Questions
          this.db.collection('quiz_sessions').doc(CONFIG.DEFAULT_ROOM_PIN)
            .onSnapshot((doc) => {
              if (doc.exists) {
                const roomData = doc.data();
                this.state = {
                  ...this.state,
                  status: roomData.status || 'LOBBY',
                  currentQuestionIndex: roomData.currentQuestionIndex || 0,
                  questionStartTime: roomData.questionStartTime || null,
                  questions: roomData.questions || CONFIG.PRESET_QUESTIONS,
                  pin: roomData.pin || CONFIG.DEFAULT_ROOM_PIN
                };
                this.saveToLocalStorage(this.state);
                this.notifyListeners();
              } else {
                // Initialize room doc if missing
                this.db.collection('quiz_sessions').doc(CONFIG.DEFAULT_ROOM_PIN).set({
                  pin: CONFIG.DEFAULT_ROOM_PIN,
                  status: 'LOBBY',
                  currentQuestionIndex: 0,
                  questionStartTime: null,
                  questions: CONFIG.PRESET_QUESTIONS
                });
              }
            }, (error) => {
              console.warn("Firestore Room Listener Warning:", error);
              if (error.code === 'permission-denied') {
                console.error("🔒 FIRESTORE RULES ARE LOCKED! Go to https://console.firebase.google.com/project/quiz-33607/firestore/rules and set allow read, write: if true;");
              }
            });

          // 2. Listen to Sub-collection of Participants (Scaled for 500+ Live Students!)
          this.db.collection('quiz_sessions').doc(CONFIG.DEFAULT_ROOM_PIN)
            .collection('participants')
            .onSnapshot((snapshot) => {
              const updatedParticipants = {};
              snapshot.forEach((doc) => {
                updatedParticipants[doc.id] = doc.data();
              });
              this.state = {
                ...this.state,
                participants: updatedParticipants
              };
              this.saveToLocalStorage(this.state);
              this.notifyListeners();
            }, (error) => {
              console.warn("Firestore Participants Listener Warning:", error);
              if (error.code === 'permission-denied') {
                console.error("🔒 FIRESTORE RULES ARE LOCKED! Enable read/write in Firebase Console.");
              }
            });
        }
      } catch (err) {
        console.warn("Firebase Cloud initialization fallback to local sync:", err);
      }
    }
  }

  subscribe(callback) {
    this.listeners.push(callback);
    callback(this.state);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  notifyListeners() {
    this.listeners.forEach(cb => cb(this.state));
  }

  // Update Main Room State (Start, Next, Pause, End)
  async updateState(updaterFn) {
    if (typeof updaterFn === 'function') {
      this.state = updaterFn(this.state);
    } else {
      this.state = { ...this.state, ...updaterFn };
    }

    this.saveToLocalStorage(this.state);
    this.channel.postMessage({ type: 'STATE_UPDATE', state: this.state });
    this.notifyListeners();

    // Push Room Meta Update to Firebase Cloud
    if (this.db) {
      try {
        await this.db.collection('quiz_sessions').doc(CONFIG.DEFAULT_ROOM_PIN).set({
          status: this.state.status,
          currentQuestionIndex: this.state.currentQuestionIndex,
          questionStartTime: this.state.questionStartTime || null,
          questions: this.state.questions,
          pin: CONFIG.DEFAULT_ROOM_PIN
        }, { merge: true });
      } catch (err) {
        console.error("Firestore room state update error:", err);
      }
    }
  }

  getRoomState() {
    return this.state;
  }

  getCurrentQuestion() {
    if (!this.state.questions || this.state.questions.length === 0) return null;
    return this.state.questions[this.state.currentQuestionIndex] || null;
  }

  // Atomic Write for 500+ Students Registration (Async & Awaited)
  async registerParticipant(participant) {
    const playerData = {
      id: participant.id,
      name: participant.name,
      hometown: participant.hometown || participant.roll || 'N/A',
      dept: participant.dept,
      avatar: participant.avatar || '🎓',
      score: 0,
      answers: {},
      joinedAt: Date.now()
    };

    // Update Local State
    this.updateState((prev) => {
      const updatedParticipants = { ...prev.participants };
      updatedParticipants[participant.id] = playerData;
      return { ...prev, participants: updatedParticipants };
    });

    // Atomic Push to Firebase Firestore Sub-collection
    if (this.db) {
      try {
        await this.db.collection('quiz_sessions').doc(CONFIG.DEFAULT_ROOM_PIN)
          .collection('participants').doc(participant.id)
          .set(playerData, { merge: true });
        console.log("✅ Student registered in Firebase Cloud Firestore!");
      } catch (err) {
        console.error("Firestore register participant error:", err);
      }
    }
  }

  // Atomic Write for Student Answer Submission (Async & Awaited)
  async submitAnswer(participantId, questionIndex, selectedOptionIndex, timeSpentSeconds) {
    const question = this.state.questions[questionIndex];
    if (!question) return;

    const isCorrect = selectedOptionIndex === question.correctAnswer;
    let pointsEarned = 0;
    if (isCorrect) {
      const timeLimit = question.timeLimit || 30;
      const speedFactor = Math.max(0, (timeLimit - timeSpentSeconds) / timeLimit);
      pointsEarned = Math.round(100 + (speedFactor * 900));
    }

    const player = this.state.participants[participantId] || { answers: {}, score: 0 };
    const updatedAnswers = { ...(player.answers || {}) };
    updatedAnswers[questionIndex] = {
      selectedOption: selectedOptionIndex,
      timeSpent: timeSpentSeconds,
      correct: isCorrect,
      score: pointsEarned
    };

    const newTotalScore = Object.values(updatedAnswers).reduce((sum, a) => sum + (a.score || 0), 0);

    const updatedPlayer = {
      ...player,
      answers: updatedAnswers,
      score: newTotalScore
    };

    // Update Local State
    this.updateState((prev) => {
      const updatedParticipants = { ...prev.participants };
      updatedParticipants[participantId] = updatedPlayer;
      return { ...prev, participants: updatedParticipants };
    });

    // Atomic Write to Firebase Cloud Sub-collection
    if (this.db) {
      try {
        await this.db.collection('quiz_sessions').doc(CONFIG.DEFAULT_ROOM_PIN)
          .collection('participants').doc(participantId)
          .set(updatedPlayer, { merge: true });
      } catch (err) {
        console.error("Firestore submit answer error:", err);
      }
    }
  }

  // Kick Participant from Cloud and Local State
  kickParticipantFromStore(participantId) {
    this.updateState(prev => {
      const updated = { ...prev.participants };
      delete updated[participantId];
      return { ...prev, participants: updated };
    });

    if (this.isFirebaseReady && this.db) {
      this.db.collection('quiz_sessions').doc(CONFIG.DEFAULT_ROOM_PIN)
        .collection('participants').doc(participantId)
        .delete()
        .catch(err => console.error("Firestore kick error:", err));
    }
  }

  resetRoom() {
    this.updateState({
      status: 'LOBBY',
      currentQuestionIndex: 0,
      questionStartTime: null,
      participants: {}
    });

    // Delete participants sub-collection from Cloud
    if (this.isFirebaseReady && this.db) {
      this.db.collection('quiz_sessions').doc(CONFIG.DEFAULT_ROOM_PIN)
        .collection('participants').get().then(snapshot => {
          snapshot.forEach(doc => doc.ref.delete());
        }).catch(err => console.error("Firestore reset error:", err));
    }
  }
}

const quizStore = new QuizStore();
