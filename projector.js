/* ==========================================================================
   PROJECTOR MODE CONTROLLER & PODIUM ANIMATIONS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const lobbyStage = document.getElementById('projector-lobby-stage');
  const questionStage = document.getElementById('projector-question-stage');
  const podiumStage = document.getElementById('projector-podium-stage');

  const projectorPinEl = document.getElementById('projector-pin-code');
  const joinCountEl = document.getElementById('projector-join-count');

  const qNumberEl = document.getElementById('proj-q-number');
  const qCategoryEl = document.getElementById('proj-q-category');
  const qTextEl = document.getElementById('proj-q-text');

  const barCount0 = document.getElementById('bar-count-0');
  const barCount1 = document.getElementById('bar-count-1');
  const barCount2 = document.getElementById('bar-count-2');
  const barCount3 = document.getElementById('bar-count-3');

  const barFill0 = document.getElementById('bar-fill-0');
  const barFill1 = document.getElementById('bar-fill-1');
  const barFill2 = document.getElementById('bar-fill-2');
  const barFill3 = document.getElementById('bar-fill-3');

  let qrGenerated = false;

  function generateQRCode(pin) {
    const qrContainer = document.getElementById('projector-qr');
    if (!qrContainer || qrGenerated) return;

    const joinUrl = `${window.location.origin}${window.location.pathname.replace('projector.html', 'join.html')}?pin=${pin}`;

    qrContainer.innerHTML = '';
    if (typeof QRCode !== 'undefined') {
      new QRCode(qrContainer, {
        text: joinUrl,
        width: 220,
        height: 220,
        colorDark: "#0d0a1a",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
      });
      qrGenerated = true;
    }
  }

  quizStore.subscribe((state) => {
    if (projectorPinEl) projectorPinEl.textContent = state.pin || CONFIG.DEFAULT_ROOM_PIN;
    generateQRCode(state.pin || CONFIG.DEFAULT_ROOM_PIN);

    const playersList = Object.values(state.participants || {});
    if (joinCountEl) joinCountEl.textContent = playersList.length;

    if (state.status === 'LOBBY') {
      if (lobbyStage) lobbyStage.classList.remove('hidden');
      if (questionStage) questionStage.classList.add('hidden');
      if (podiumStage) podiumStage.classList.add('hidden');

    } else if (state.status === 'ACTIVE' || state.status === 'PAUSED') {
      if (lobbyStage) lobbyStage.classList.add('hidden');
      if (questionStage) questionStage.classList.remove('hidden');
      if (podiumStage) podiumStage.classList.add('hidden');

      renderProjectorQuestion(state, playersList);

    } else if (state.status === 'FINISHED') {
      if (lobbyStage) lobbyStage.classList.add('hidden');
      if (questionStage) questionStage.classList.add('hidden');
      if (podiumStage) podiumStage.classList.remove('hidden');

      renderWinnerPodium(playersList);
    }
  });

  function renderProjectorQuestion(state, playersList) {
    const qIndex = state.currentQuestionIndex;
    const question = state.questions[qIndex];
    if (!question) return;

    if (qNumberEl) qNumberEl.textContent = `Question ${qIndex + 1} of ${state.questions.length}`;
    if (qCategoryEl) qCategoryEl.textContent = question.category || 'General';

    // Render visual graphic icon on stage display
    const qCard = document.querySelector('.projector-question-card');
    let visualEl = document.getElementById('proj-visual-icon');
    if (!visualEl && qCard) {
      visualEl = document.createElement('div');
      visualEl.id = 'proj-visual-icon';
      visualEl.style.fontSize = '4.5rem';
      visualEl.style.marginBottom = '12px';
      visualEl.style.textAlign = 'center';
      visualEl.style.filter = 'drop-shadow(0 0 20px rgba(37, 99, 235, 0.6))';
      qCard.insertBefore(visualEl, qTextEl);
    }
    if (visualEl) {
      if (question.visual) {
        visualEl.textContent = question.visual;
        visualEl.classList.remove('hidden');
      } else {
        visualEl.classList.add('hidden');
      }
    }

    if (qTextEl) qTextEl.textContent = question.question;

    const counts = [0, 0, 0, 0];
    playersList.forEach(player => {
      if (player.answers && player.answers[qIndex]) {
        const selected = player.answers[qIndex].selectedOption;
        if (selected >= 0 && selected < 4) {
          counts[selected]++;
        }
      }
    });

    const maxVotes = Math.max(...counts, 1);

    [barFill0, barFill1, barFill2, barFill3].forEach((fillEl, idx) => {
      if (fillEl) {
        const percent = (counts[idx] / maxVotes) * 100;
        fillEl.style.height = `${percent}%`;
      }
    });

    if (barCount0) barCount0.textContent = counts[0];
    if (barCount1) barCount1.textContent = counts[1];
    if (barCount2) barCount2.textContent = counts[2];
    if (barCount3) barCount3.textContent = counts[3];
  }

  let confettiTriggered = false;

  function renderWinnerPodium(playersList) {
    const ranked = LeaderboardManager.getRankedParticipants(playersList);

    const first = ranked[0];
    const second = ranked[1];
    const third = ranked[2];

    const p1Name = document.getElementById('podium-1st-name');
    const p1Score = document.getElementById('podium-1st-score');
    const p1Avatar = document.getElementById('podium-1st-avatar');

    const p2Name = document.getElementById('podium-2nd-name');
    const p2Score = document.getElementById('podium-2nd-score');
    const p2Avatar = document.getElementById('podium-2nd-avatar');

    const p3Name = document.getElementById('podium-3rd-name');
    const p3Score = document.getElementById('podium-3rd-score');
    const p3Avatar = document.getElementById('podium-3rd-avatar');

    if (first) {
      if (p1Name) p1Name.textContent = first.name;
      if (p1Score) p1Score.textContent = `${first.score} pts`;
      if (p1Avatar) p1Avatar.textContent = first.avatar || '👑';
    }

    if (second) {
      if (p2Name) p2Name.textContent = second.name;
      if (p2Score) p2Score.textContent = `${second.score} pts`;
      if (p2Avatar) p2Avatar.textContent = second.avatar || '🥈';
    }

    if (third) {
      if (p3Name) p3Name.textContent = third.name;
      if (p3Score) p3Score.textContent = `${third.score} pts`;
      if (p3Avatar) p3Avatar.textContent = third.avatar || '🥉';
    }

    if (!confettiTriggered && typeof confetti !== 'undefined') {
      confettiTriggered = true;
      const duration = 4 * 1000;
      const end = Date.now() + duration;

      (function frame() {
        confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 } });
        confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 } });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      }());
    }
  }
});
