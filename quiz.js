/* ==========================================================================
   PARTICIPANT QUIZ CONTROLLER & ANTI-CHEAT MONITOR
   Per-Participant Guaranteed Timer & Progression Engine + Refresh Safety Guard
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const participantData = JSON.parse(sessionStorage.getItem('quiz_participant'));

  if (!participantData && !window.location.pathname.includes('index.html') && !window.location.pathname.includes('join.html')) {
    window.location.href = 'join.html';
    return;
  }

  const waitingScreen = document.getElementById('waiting-screen');
  const quizScreen = document.getElementById('quiz-screen');
  const questionNumberEl = document.getElementById('question-number');
  const questionCategoryEl = document.getElementById('question-category');
  const questionTextEl = document.getElementById('question-text');
  const optionsGridEl = document.getElementById('options-grid');
  const progressFillEl = document.getElementById('progress-fill');
  const progressTextEl = document.getElementById('progress-text');
  const timerCircle = document.getElementById('timer-progress-circle');
  const timerText = document.getElementById('timer-text');
  const timerContainer = document.querySelector('.timer-container');
  const lockedFeedbackEl = document.getElementById('locked-feedback');
  const btnSoundToggle = document.getElementById('btn-sound-toggle');
  const btnSubmitAnswer = document.getElementById('btn-submit-answer');

  // Per-Participant Progression State
  let localQuestionIndex = 0;
  let questionStartTime = 0;
  let activeStateStatus = 'LOBBY';
  let isParticipantEliminated = false;
  let isQuizRendered = false;
  let isNavigatingToResult = false;
  let isPageReloading = false;

  let currentSelectedOption = -1;
  let lastSelectionTimeSpent = 30;

  const optionMeta = [
    { class: 'option-red', shape: '▲' },
    { class: 'option-blue', shape: '◆' },
    { class: 'option-yellow', shape: '●' },
    { class: 'option-green', shape: '■' }
  ];

  // Sound Toggle Button Handler
  if (btnSoundToggle) {
    btnSoundToggle.addEventListener('click', () => {
      const muted = QuizSoundManager.toggleMute();
      btnSoundToggle.textContent = muted ? '🔇 Sound Muted' : '🔊 Sound On';
    });
    btnSoundToggle.textContent = QuizSoundManager.isMuted ? '🔇 Sound Muted' : '🔊 Sound On';
  }

  // Submit Answer & Next Question Button Listener
  if (btnSubmitAnswer) {
    btnSubmitAnswer.addEventListener('click', async () => {
      if (currentSelectedOption < 0 || isParticipantEliminated) return;
      await handleManualSubmitAndAdvance();
    });
  }

  // --------------------------------------------------------------------------
  // ANTI-CHEAT MONITORING: DISQUALIFY ON TAB SWITCHING
  // Page Refreshes & Redirects are Protected via beforeunload Guard
  // --------------------------------------------------------------------------
  window.addEventListener('beforeunload', () => {
    isPageReloading = true;
    isNavigatingToResult = true;
  });

  function triggerElimination(reason) {
    if (isParticipantEliminated || isNavigatingToResult || isPageReloading || activeStateStatus !== 'ACTIVE') return;
    isParticipantEliminated = true;
    quizTimer.stop();

    if (participantData && participantData.id) {
      quizStore.eliminateParticipant(participantData.id, reason);
    }

    renderEliminationScreen(reason);
  }

  function renderEliminationScreen(reason) {
    if (quizScreen) quizScreen.classList.add('hidden');
    if (waitingScreen) {
      waitingScreen.classList.remove('hidden');
      waitingScreen.className = 'glass-card text-center disqualified-card';
      waitingScreen.innerHTML = `
        <div style="font-size: 4rem; margin-bottom: 16px;">⛔</div>
        <h2 style="font-size: 2.2rem; color: var(--danger); margin-bottom: 12px;">YOU ARE DISQUALIFIED!</h2>
        <p style="font-size: 1.1rem; color: #fff; margin-bottom: 20px;">
          Reason: <strong>${reason}</strong>
        </p>
        <p style="font-size: 0.95rem; color: var(--text-secondary); margin-bottom: 24px;">
          For fair competition, exiting or changing the window during an active quiz is prohibited. You have been eliminated back to the lobby.
        </p>
        <a href="index.html" class="btn btn-secondary btn-block" style="max-width: 280px; margin: 0 auto;">
          🏠 Return to Main Page
        </a>
      `;
    }
  }

  // Anti-Cheat Window Event Handlers with Refresh & Navigation Protection
  const onVisibilityChange = () => {
    if (isNavigatingToResult || isPageReloading) return;
    if (document.hidden && activeStateStatus === 'ACTIVE' && !isParticipantEliminated) {
      triggerElimination("Left or switched tab during active quiz");
    }
  };

  const onWindowBlur = () => {
    if (isNavigatingToResult || isPageReloading) return;
    if (activeStateStatus === 'ACTIVE' && !isParticipantEliminated) {
      triggerElimination("Changed window focus during active quiz");
    }
  };

  const onPageHide = () => {
    if (isNavigatingToResult || isPageReloading) return;
    if (activeStateStatus === 'ACTIVE' && !isParticipantEliminated) {
      triggerElimination("Exited page during active quiz");
    }
  };

  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('blur', onWindowBlur);
  window.addEventListener('pagehide', onPageHide);

  function disableAntiCheatListeners() {
    isNavigatingToResult = true;
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('blur', onWindowBlur);
    window.removeEventListener('pagehide', onPageHide);
  }

  // --------------------------------------------------------------------------
  // STORE SUBSCRIPTION & QUIZ RENDERING
  // --------------------------------------------------------------------------
  quizStore.subscribe((state) => {
    activeStateStatus = state.status;

    // Check if participant is eliminated in cloud state
    const player = participantData ? state.participants[participantData.id] : null;
    if (player && player.eliminated && !isNavigatingToResult && !isPageReloading) {
      const totalQ = (state.questions || CONFIG.PRESET_QUESTIONS).length;
      const answersCount = Object.keys(player.answers || {}).length;
      if (answersCount < totalQ) {
        isParticipantEliminated = true;
        renderEliminationScreen(player.eliminationReason || "Eliminated from active quiz");
        return;
      }
    }

    if (state.status === 'LOBBY') {
      isQuizRendered = false;
      if (waitingScreen && !isParticipantEliminated) {
        waitingScreen.classList.remove('hidden');
        waitingScreen.className = 'glass-card text-center';
        waitingScreen.innerHTML = `
          <div style="font-size: 4rem; margin-bottom: 20px;" class="pulse-glow">⏳</div>
          <h2 style="font-size: 2.2rem; margin-bottom: 12px;">You're in the Lobby!</h2>
          <p style="font-size: 1.1rem; margin-bottom: 24px;">
            Sit tight! The host will start the quiz as soon as all participants have joined.
          </p>
          <div class="badge badge-success" style="font-size: 0.95rem; padding: 10px 20px;">
            ● Connected to Host Room
          </div>
        `;
      }
      if (quizScreen) quizScreen.classList.add('hidden');
      return;
    }

    if (state.status === 'FINISHED') {
      disableAntiCheatListeners();
      window.location.href = 'result.html';
      return;
    }

    if ((state.status === 'ACTIVE' || state.status === 'PAUSED') && !isParticipantEliminated) {
      if (waitingScreen) waitingScreen.classList.add('hidden');
      if (quizScreen) quizScreen.classList.remove('hidden');

      // Seamlessly restore quiz progress on page reload
      if (!isQuizRendered) {
        isQuizRendered = true;
        if (player && player.answers) {
          const answeredCount = Object.keys(player.answers).length;
          localQuestionIndex = answeredCount;
        } else {
          localQuestionIndex = 0;
        }
        renderCurrentLocalQuestion(state);
      }
    }
  });

  function renderCurrentLocalQuestion(state) {
    const questions = state.questions || CONFIG.PRESET_QUESTIONS;
    const totalQ = questions.length;

    if (localQuestionIndex >= totalQ) {
      disableAntiCheatListeners();
      window.location.href = 'result.html';
      return;
    }

    const question = questions[localQuestionIndex];
    if (!question) return;

    currentSelectedOption = -1;
    lastSelectionTimeSpent = 30;
    questionStartTime = Date.now();

    questionNumberEl.textContent = `Question ${localQuestionIndex + 1}`;
    questionCategoryEl.textContent = question.category || 'General Quiz';
    
    // Render visual graphic icon if present
    const questionCard = document.querySelector('.question-card');
    let visualEl = document.getElementById('question-visual-icon');
    if (!visualEl && questionCard) {
      visualEl = document.createElement('div');
      visualEl.id = 'question-visual-icon';
      visualEl.className = 'question-visual-icon';
      questionCard.insertBefore(visualEl, questionCategoryEl);
    }
    if (visualEl) {
      if (question.visual) {
        visualEl.textContent = question.visual;
        visualEl.classList.remove('hidden');
      } else {
        visualEl.classList.add('hidden');
      }
    }

    questionTextEl.textContent = question.question;

    progressTextEl.textContent = `${localQuestionIndex + 1} / ${totalQ}`;
    progressFillEl.style.width = `${((localQuestionIndex + 1) / totalQ) * 100}%`;

    if (btnSubmitAnswer) {
      btnSubmitAnswer.disabled = true;
      btnSubmitAnswer.textContent = 'Submit Answer & Next Question 🚀';
    }

    lockedFeedbackEl.classList.add('hidden');

    optionsGridEl.innerHTML = '';

    question.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      const meta = optionMeta[idx % optionMeta.length];
      btn.className = `option-btn ${meta.class}`;
      btn.innerHTML = `<span class="option-shape">${meta.shape}</span> ${optText}`;

      // Allow option switching while timer is ticking!
      btn.addEventListener('click', () => handleOptionSwitch(idx, question));

      optionsGridEl.appendChild(btn);
    });

    // Start 30-second timer for this question on participant's screen
    startTimer(question.timeLimit || CONFIG.DEFAULT_TIME_LIMIT);
  }

  function handleOptionSwitch(optionIdx, question) {
    if (isParticipantEliminated) return;
    
    QuizSoundManager.playOptionClick();
    currentSelectedOption = optionIdx;
    lastSelectionTimeSpent = (Date.now() - questionStartTime) / 1000;

    const buttons = optionsGridEl.querySelectorAll('.option-btn');
    buttons.forEach((btn, idx) => {
      if (idx === optionIdx) {
        btn.classList.add('selected');
      } else {
        btn.classList.remove('selected');
      }
    });

    if (btnSubmitAnswer) {
      btnSubmitAnswer.disabled = false;
    }

    const isBonus = lastSelectionTimeSpent <= CONFIG.SPEED_BONUS_THRESHOLD_SEC;
    const bonusMsg = isBonus ? `<span class="speed-bonus-pill">⚡ Speed Bonus Eligible (<15s)</span>` : '';
    showLockedFeedback(`Option selected! You can switch options or click Submit below. ${bonusMsg}`);
  }

  function startTimer(seconds) {
    const strokeDashArray = 176;

    quizTimer.start(
      seconds,
      (remaining, total) => {
        timerText.textContent = remaining;
        const offset = strokeDashArray - (remaining / total) * strokeDashArray;
        if (timerCircle) timerCircle.style.strokeDashoffset = offset;

        // Interactive Clock Tik-Tik Sound Effect
        QuizSoundManager.playTick(remaining <= 5);

        if (timerContainer) {
          if (remaining <= 5) {
            timerContainer.className = 'timer-container timer-danger';
          } else if (remaining <= 10) {
            timerContainer.className = 'timer-container timer-warning';
          } else {
            timerContainer.className = 'timer-container';
          }
        }
      },
      () => {
        if (!isParticipantEliminated && !isNavigatingToResult && !isPageReloading) {
          handleTimeExpired();
        }
      }
    );
  }

  async function handleManualSubmitAndAdvance() {
    quizTimer.stop();
    if (btnSubmitAnswer) {
      btnSubmitAnswer.disabled = true;
      btnSubmitAnswer.textContent = 'Submitting & Advancing... ⏳';
    }

    const buttons = optionsGridEl.querySelectorAll('.option-btn');
    buttons.forEach(btn => btn.disabled = true);

    // Save student answer to store
    await quizStore.submitAnswer(participantData.id, localQuestionIndex, currentSelectedOption, lastSelectionTimeSpent);

    // Advance to next question on THIS participant's screen
    advanceToNextLocalQuestion();
  }

  async function handleTimeExpired() {
    quizTimer.stop();
    QuizSoundManager.playTimeUp();

    if (btnSubmitAnswer) {
      btnSubmitAnswer.disabled = true;
      btnSubmitAnswer.textContent = 'Timer Expired! Advancing...';
    }

    const buttons = optionsGridEl.querySelectorAll('.option-btn');
    buttons.forEach(btn => btn.disabled = true);

    // Finalize submission on timer expiry
    const timeSpent = currentSelectedOption >= 0 ? lastSelectionTimeSpent : CONFIG.DEFAULT_TIME_LIMIT;
    await quizStore.submitAnswer(participantData.id, localQuestionIndex, currentSelectedOption, timeSpent);

    if (currentSelectedOption === -1) {
      showLockedFeedback("⏰ Time Expired! No option selected (0 pts credited). Advancing...");
    } else {
      showLockedFeedback("⏰ Time Expired! Selected option submitted. Advancing...");
    }

    // Advance to next question on THIS participant's screen
    advanceToNextLocalQuestion();
  }

  function advanceToNextLocalQuestion() {
    localQuestionIndex++;
    const state = quizStore.getRoomState();
    const totalQ = (state.questions || CONFIG.PRESET_QUESTIONS).length;

    if (localQuestionIndex < totalQ) {
      setTimeout(() => {
        renderCurrentLocalQuestion(state);
      }, 400);
    } else {
      // 35th Question Finished! Disable anti-cheat before redirecting!
      disableAntiCheatListeners();
      setTimeout(() => {
        window.location.href = 'result.html';
      }, 400);
    }
  }

  function showLockedFeedback(msg) {
    lockedFeedbackEl.innerHTML = msg;
    lockedFeedbackEl.classList.remove('hidden');
  }
});
