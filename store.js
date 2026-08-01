/* ==========================================================================
   REAL-TIME DATA STORE ENGINE (Firestore + BroadcastChannel Fallback)
   ========================================================================== */

class QuizStore {
  constructor() {
    this.channel = new BroadcastChannel('quiz_platform_sync');
    this.listeners = [];
    this.isFirebaseReady = false;
    this.db = null;

    this.state = this.loadInitialState();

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
        if (!firebase.apps.length && CONFIG.FIREBASE_CONFIG.apiKey !== "YOUR_FIREBASE_API_KEY") {
          firebase.initializeApp(CONFIG.FIREBASE_CONFIG);
          this.db = firebase.firestore();
          this.isFirebaseReady = true;

          this.db.collection('quiz_sessions').doc(CONFIG.DEFAULT_ROOM_PIN)
            .onSnapshot((doc) => {
              if (doc.exists) {
                this.state = doc.data();
                this.saveToLocalStorage(this.state);
                this.notifyListeners();
              }
            });
        }
      } catch (err) {
        console.warn("Firebase not configured, using local real-time sync:", err);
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

  updateState(updaterFn) {
    if (typeof updaterFn === 'function') {
      this.state = updaterFn(this.state);
    } else {
      this.state = { ...this.state, ...updaterFn };
    }

    this.saveToLocalStorage(this.state);
    this.channel.postMessage({ type: 'STATE_UPDATE', state: this.state });
    this.notifyListeners();

    if (this.isFirebaseReady && this.db) {
      this.db.collection('quiz_sessions').doc(CONFIG.DEFAULT_ROOM_PIN).set(this.state)
        .catch(err => console.error("Firestore sync error:", err));
    }
  }

  getRoomState() {
    return this.state;
  }

  getCurrentQuestion() {
    if (!this.state.questions || this.state.questions.length === 0) return null;
    return this.state.questions[this.state.currentQuestionIndex] || null;
  }

  registerParticipant(participant) {
    this.updateState((prev) => {
      const updatedParticipants = { ...prev.participants };
      updatedParticipants[participant.id] = {
        id: participant.id,
        name: participant.name,
        roll: participant.roll,
        dept: participant.dept,
        avatar: participant.avatar || '🎓',
        score: 0,
        answers: {},
        joinedAt: Date.now()
      };
      return { ...prev, participants: updatedParticipants };
    });
  }

  submitAnswer(participantId, questionIndex, selectedOptionIndex, timeSpentSeconds) {
    this.updateState((prev) => {
      const question = prev.questions[questionIndex];
      if (!question) return prev;

      const isCorrect = selectedOptionIndex === question.correctAnswer;

      let pointsEarned = 0;
      if (isCorrect) {
        const timeLimit = question.timeLimit || 30;
        const speedFactor = Math.max(0, (timeLimit - timeSpentSeconds) / timeLimit);
        pointsEarned = Math.round(100 + (speedFactor * 900));
      }

      const updatedParticipants = { ...prev.participants };
      const player = updatedParticipants[participantId];
      if (player) {
        player.answers[questionIndex] = {
          selectedOption: selectedOptionIndex,
          timeSpent: timeSpentSeconds,
          correct: isCorrect,
          score: pointsEarned
        };

        player.score = Object.values(player.answers).reduce((sum, a) => sum + (a.score || 0), 0);
      }

      return { ...prev, participants: updatedParticipants };
    });
  }

  resetRoom() {
    this.updateState({
      status: 'LOBBY',
      currentQuestionIndex: 0,
      questionStartTime: null,
      participants: {}
    });
  }
}

const quizStore = new QuizStore();
