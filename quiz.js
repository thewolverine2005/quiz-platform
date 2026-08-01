/* ==========================================================================
   PARTICIPANT QUIZ CONTROLLER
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

  let currentQuestionIndex = -1;
  let hasSubmittedForCurrent = false;
  let questionStartTime = 0;

  const optionMeta = [
    { class: 'option-red', shape: '▲' },
    { class: 'option-blue', shape: '◆' },
    { class: 'option-yellow', shape: '●' },
    { class: 'option-green', shape: '■' }
  ];

  quizStore.subscribe((state) => {
    if (state.status === 'LOBBY') {
      if (waitingScreen) waitingScreen.classList.remove('hidden');
      if (quizScreen) quizScreen.classList.add('hidden');
      return;
    }

    if (state.status === 'FINISHED') {
      window.location.href = 'result.html';
      return;
    }

    if (waitingScreen) waitingScreen.classList.add('hidden');
    if (quizScreen) quizScreen.classList.remove('hidden');

    if (currentQuestionIndex !== state.currentQuestionIndex) {
      currentQuestionIndex = state.currentQuestionIndex;
      hasSubmittedForCurrent = false;
      renderQuestion(state);
    }
  });

  function renderQuestion(state) {
    const question = state.questions[currentQuestionIndex];
    if (!question) return;

    questionStartTime = Date.now();

    const totalQ = state.questions.length;
    questionNumberEl.textContent = `Question ${currentQuestionIndex + 1}`;
    questionCategoryEl.textContent = question.category || 'General Quiz';
    questionTextEl.textContent = question.question;

    progressTextEl.textContent = `${currentQuestionIndex + 1} / ${totalQ}`;
    progressFillEl.style.width = `${((currentQuestionIndex + 1) / totalQ) * 100}%`;

    lockedFeedbackEl.classList.add('hidden');

    const player = state.participants[participantData.id];
    const prevAnswer = player && player.answers ? player.answers[currentQuestionIndex] : null;

    optionsGridEl.innerHTML = '';

    question.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      const meta = optionMeta[idx % optionMeta.length];
      btn.className = `option-btn ${meta.class}`;
      btn.innerHTML = `<span class="option-shape">${meta.shape}</span> ${optText}`;

      if (prevAnswer) {
        hasSubmittedForCurrent = true;
        btn.disabled = true;
        if (prevAnswer.selectedOption === idx) {
          btn.classList.add('selected');
        }
      } else {
        btn.addEventListener('click', () => handleOptionClick(idx, question));
      }

      optionsGridEl.appendChild(btn);
    });

    if (prevAnswer) {
      showLockedFeedback("Answer Submitted! Waiting for next question...");
    } else {
      startTimer(question.timeLimit || CONFIG.DEFAULT_TIME_LIMIT);
    }
  }

  function startTimer(seconds) {
    const strokeDashArray = 176;

    quizTimer.start(
      seconds,
      (remaining, total) => {
        timerText.textContent = remaining;
        const offset = strokeDashArray - (remaining / total) * strokeDashArray;
        if (timerCircle) timerCircle.style.strokeDashoffset = offset;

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
        if (!hasSubmittedForCurrent) {
          handleTimeExpired();
        }
      }
    );
  }

  async function handleOptionClick(optionIdx, question) {
    if (hasSubmittedForCurrent) return;
    hasSubmittedForCurrent = true;
    quizTimer.stop();

    const timeSpentSeconds = (Date.now() - questionStartTime) / 1000;

    const buttons = optionsGridEl.querySelectorAll('.option-btn');
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === optionIdx) {
        btn.classList.add('selected');
      }
    });

    await quizStore.submitAnswer(participantData.id, currentQuestionIndex, optionIdx, timeSpentSeconds);
    showLockedFeedback("Answer Locked! Waiting for host to advance...");
  }

  async function handleTimeExpired() {
    hasSubmittedForCurrent = true;
    const buttons = optionsGridEl.querySelectorAll('.option-btn');
    buttons.forEach(btn => btn.disabled = true);

    await quizStore.submitAnswer(participantData.id, currentQuestionIndex, -1, CONFIG.DEFAULT_TIME_LIMIT);
    showLockedFeedback("⏰ Time Expired! Answer locked.");
  }

  function showLockedFeedback(msg) {
    lockedFeedbackEl.textContent = msg;
    lockedFeedbackEl.classList.remove('hidden');
  }
});
