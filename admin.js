/* ==========================================================================
   ADMIN DASHBOARD CONTROLLER & EXCEL EXPORTER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  if (typeof adminAuth !== 'undefined') {
    adminAuth.requireAuth();
  }

  const navTabs = document.querySelectorAll('.admin-nav-item a');
  const sections = document.querySelectorAll('.admin-section');

  navTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      if (tab.getAttribute('href') && tab.getAttribute('href') !== '#') return;
      e.preventDefault();
      const targetId = tab.getAttribute('data-target');

      navTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      sections.forEach(s => {
        if (s.id === targetId) {
          s.classList.remove('hidden');
        } else {
          s.classList.add('hidden');
        }
      });
    });
  });

  const roomStatusDot = document.getElementById('room-status-dot');
  const roomStatusText = document.getElementById('room-status-text');
  const currentQText = document.getElementById('current-q-text');

  const btnStart = document.getElementById('btn-start-quiz');
  const btnNext = document.getElementById('btn-next-q');
  const btnPause = document.getElementById('btn-pause-quiz');
  const btnEnd = document.getElementById('btn-end-quiz');
  const btnReset = document.getElementById('btn-reset-quiz');
  const btnExportExcel = document.getElementById('btn-export-excel');

  const statPlayers = document.getElementById('stat-players');
  const statQuestions = document.getElementById('stat-questions');
  const statAvgScore = document.getElementById('stat-avg-score');

  const participantsTableBody = document.getElementById('participants-table-body');
  const questionsListContainer = document.getElementById('questions-list-container');

  const btnAddQuestion = document.getElementById('btn-add-question');
  const questionModal = document.getElementById('question-modal');
  const btnCloseModal = document.getElementById('btn-close-modal');
  const formQuestion = document.getElementById('form-question');

  quizStore.subscribe((state) => {
    updateRoomControlsUI(state);
    updateStatsUI(state);
    renderQuestionsList(state);
    renderParticipantsList(state);
  });

  function updateRoomControlsUI(state) {
    if (!roomStatusDot || !roomStatusText) return;

    roomStatusText.textContent = state.status;
    roomStatusDot.className = `status-dot ${state.status.toLowerCase()}`;

    const totalQ = state.questions ? state.questions.length : 0;
    currentQText.textContent = `Question ${state.currentQuestionIndex + 1} / ${totalQ}`;

    if (state.status === 'LOBBY') {
      if (btnStart) btnStart.disabled = false;
      if (btnNext) btnNext.disabled = true;
      if (btnPause) btnPause.disabled = true;
      if (btnEnd) btnEnd.disabled = true;
    } else if (state.status === 'ACTIVE') {
      if (btnStart) btnStart.disabled = true;
      if (btnNext) btnNext.disabled = state.currentQuestionIndex >= totalQ - 1;
      if (btnPause) btnPause.disabled = false;
      if (btnEnd) btnEnd.disabled = false;
    } else if (state.status === 'PAUSED') {
      if (btnStart) btnStart.disabled = false;
      if (btnNext) btnNext.disabled = false;
      if (btnPause) btnPause.disabled = true;
      if (btnEnd) btnEnd.disabled = false;
    } else if (state.status === 'FINISHED') {
      if (btnStart) btnStart.disabled = true;
      if (btnNext) btnNext.disabled = true;
      if (btnPause) btnPause.disabled = true;
      if (btnEnd) btnEnd.disabled = true;
    }
  }

  function updateStatsUI(state) {
    const players = Object.values(state.participants || {});
    if (statPlayers) statPlayers.textContent = players.length;
    if (statQuestions) statQuestions.textContent = state.questions ? state.questions.length : 0;

    if (statAvgScore) {
      if (players.length === 0) {
        statAvgScore.textContent = '0 pts';
      } else {
        const totalSum = players.reduce((acc, p) => acc + (p.score || 0), 0);
        statAvgScore.textContent = `${Math.round(totalSum / players.length)} pts`;
      }
    }
  }

  if (btnStart) {
    btnStart.addEventListener('click', () => {
      quizStore.updateState({ status: 'ACTIVE', questionStartTime: Date.now() });
      showToast('🚀 Quiz Started!', 'success');
    });
  }

  if (btnNext) {
    btnNext.addEventListener('click', () => {
      const state = quizStore.getRoomState();
      const nextIdx = state.currentQuestionIndex + 1;
      if (nextIdx < state.questions.length) {
        quizStore.updateState({
          currentQuestionIndex: nextIdx,
          status: 'ACTIVE',
          questionStartTime: Date.now()
        });
        showToast(`Advanced to Question ${nextIdx + 1}`, 'info');
      } else {
        quizStore.updateState({ status: 'FINISHED' });
        showToast('🏆 Quiz Finished!', 'success');
      }
    });
  }

  if (btnPause) {
    btnPause.addEventListener('click', () => {
      quizStore.updateState({ status: 'PAUSED' });
      showToast('⏸ Quiz Paused', 'warning');
    });
  }

  if (btnEnd) {
    btnEnd.addEventListener('click', () => {
      if (confirm('Are you sure you want to end the quiz session now?')) {
        quizStore.updateState({ status: 'FINISHED' });
        showToast('⏹ Quiz Ended!', 'danger');
      }
    });
  }

  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (confirm('Reset room state? All participants and progress will be cleared.')) {
        quizStore.resetRoom();
        showToast('🔄 Room Reset to Lobby', 'info');
      }
    });
  }

  if (btnExportExcel) {
    btnExportExcel.addEventListener('click', () => {
      exportResultsToExcel();
    });
  }

  function exportResultsToExcel() {
    const state = quizStore.getRoomState();
    const rankedPlayers = LeaderboardManager.getRankedParticipants(state.participants);

    if (rankedPlayers.length === 0) {
      alert('No participant data available to export.');
      return;
    }

    const excelData = rankedPlayers.map(p => ({
      Rank: p.eliminated ? 'DISQUALIFIED' : p.rank,
      Status: p.eliminated ? `Eliminated (${p.eliminationReason || 'Window Switch'})` : 'Active',
      'Team Name': p.teamName || p.name,
      'Team Leader': p.leaderName || 'N/A',
      'Phone Number': p.phone || p.hometown || 'N/A',
      'Course / Department': p.dept,
      'Total Score (pts)': p.score,
      'Speed Bonus Points (<15s)': p.speedBonusPoints || 0,
      'Total Speed (sec)': p.totalSpeed,
      'Questions Answered': Object.keys(p.answers || {}).length
    }));

    if (typeof XLSX !== 'undefined') {
      const worksheet = XLSX.utils.json_to_sheet(excelData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Quiz Results");

      const dateStr = new Date().toISOString().split('T')[0];
      XLSX.writeFile(workbook, `ApexQuiz_Live_Results_${dateStr}.xlsx`);
      showToast('📥 Results exported to Excel!', 'success');
    } else {
      alert('SheetJS Excel exporter library not loaded.');
    }
  }

  function renderQuestionsList(state) {
    if (!questionsListContainer) return;
    const questions = state.questions || [];

    if (questions.length === 0) {
      questionsListContainer.innerHTML = '<p class="text-center" style="padding: 20px;">No questions created yet.</p>';
      return;
    }

    questionsListContainer.innerHTML = questions.map((q, idx) => `
      <div class="question-item">
        <div>
          <span class="badge badge-primary" style="margin-bottom: 6px;">Q${idx + 1} • ${q.category || 'General'} • ${q.timeLimit || 30}s • ${q.marks || 100} pts</span>
          <div class="question-item-title">${q.question}</div>
          <div class="question-options-preview">
            ${q.options.map((opt, oIdx) => `
              <span class="opt-tag ${oIdx === q.correctAnswer ? 'correct-opt' : ''}">
                ${oIdx === q.correctAnswer ? '✓ ' : ''}${opt}
              </span>
            `).join('')}
          </div>
        </div>
        <div>
          <button class="btn btn-sm btn-danger" onclick="deleteQuestion(${idx})">Delete</button>
        </div>
      </div>
    `).join('');
  }

  window.deleteQuestion = function(index) {
    if (confirm('Delete this question?')) {
      quizStore.updateState(prev => {
        const updated = [...prev.questions];
        updated.splice(index, 1);
        return { ...prev, questions: updated };
      });
      showToast('Question deleted', 'warning');
    }
  };

  if (btnAddQuestion) {
    btnAddQuestion.addEventListener('click', () => {
      if (questionModal) questionModal.classList.add('active');
    });
  }

  if (btnCloseModal) {
    btnCloseModal.addEventListener('click', () => {
      if (questionModal) questionModal.classList.remove('active');
    });
  }

  if (formQuestion) {
    formQuestion.addEventListener('submit', (e) => {
      e.preventDefault();
      const qText = document.getElementById('input-q-text').value;
      const optA = document.getElementById('input-opt-a').value;
      const optB = document.getElementById('input-opt-b').value;
      const optC = document.getElementById('input-opt-c').value;
      const optD = document.getElementById('input-opt-d').value;
      const correctIdx = parseInt(document.getElementById('select-correct').value);
      const category = document.getElementById('input-category').value;
      const timeLimit = parseInt(document.getElementById('input-time').value) || 30;

      const newQ = {
        id: 'q_' + Date.now(),
        question: qText,
        options: [optA, optB, optC, optD],
        correctAnswer: correctIdx,
        category: category || 'General',
        timeLimit: timeLimit,
        marks: 100
      };

      quizStore.updateState(prev => ({
        ...prev,
        questions: [...(prev.questions || []), newQ]
      }));

      formQuestion.reset();
      if (questionModal) questionModal.classList.remove('active');
      showToast('➕ New question added!', 'success');
    });
  }

  function renderParticipantsList(state) {
    if (!participantsTableBody) return;
    const rankedList = LeaderboardManager.getRankedParticipants(state.participants);

    if (rankedList.length === 0) {
      participantsTableBody.innerHTML = '<tr><td colspan="7" class="text-center" style="padding: 20px; color: var(--text-muted);">No participants currently in room.</td></tr>';
      return;
    }

    participantsTableBody.innerHTML = rankedList.map(player => `
      <tr style="${player.eliminated ? 'opacity: 0.6; background: rgba(239, 68, 68, 0.05);' : ''}">
        <td>
          <span class="badge ${player.eliminated ? 'badge-danger' : player.rank === 1 ? 'badge-warning' : player.rank <= 3 ? 'badge-primary' : 'badge-secondary'}">
            ${player.eliminated ? 'OUT' : '#' + player.rank}
          </span>
          ${player.isTieResolvedBySpeed && !player.eliminated ? '<span title="Tiebreaker: Speed & Accuracy Resolved" style="font-size:0.75rem; margin-left:4px;">⏱️</span>' : ''}
        </td>
        <td>
          <strong>${player.avatar || '🎓'} ${player.name}</strong>
          ${player.eliminated ? '<span class="badge badge-danger" style="font-size:0.65rem; margin-left:6px;">⛔ Disqualified</span>' : ''}
        </td>
        <td>📞 ${player.phone || player.hometown || 'N/A'}</td>
        <td>${player.dept || 'N/A'}</td>
        <td>
          <strong style="color: var(--accent-gold);">${player.score} pts</strong>
          ${player.speedBonusPoints > 0 ? `<div style="font-size:0.72rem; color:var(--success);">+${player.speedBonusPoints} speed bonus</div>` : ''}
        </td>
        <td>${Object.keys(player.answers || {}).length} / ${state.questions.length}</td>
        <td>
          <button class="btn btn-sm btn-danger" onclick="kickParticipant('${player.id}')">Kick</button>
        </td>
      </tr>
    `).join('');
  }

  window.kickParticipant = function(playerId) {
    if (confirm('Remove this participant from the room?')) {
      quizStore.kickParticipantFromStore(playerId);
      showToast('Participant kicked', 'warning');
    }
  };

  // Fullscreen Projector Join QR Modal Logic
  const btnProjectorQr = document.getElementById('btn-projector-qr');
  const projectorQrModal = document.getElementById('projector-qr-modal');
  const btnCloseProjModal = document.getElementById('btn-close-proj-modal');
  let dashboardQrGenerated = false;

  if (btnProjectorQr) {
    btnProjectorQr.addEventListener('click', () => {
      if (projectorQrModal) projectorQrModal.classList.add('active');
      const container = document.getElementById('dashboard-qr-container');
      if (container && !dashboardQrGenerated) {
        const state = quizStore.getRoomState();
        const pin = state.pin || CONFIG.DEFAULT_ROOM_PIN;
        const joinUrl = `${window.location.origin}${window.location.pathname.replace('admin-dashboard.html', 'join.html')}?pin=${pin}`;

        container.innerHTML = '';
        if (typeof QRCode !== 'undefined') {
          new QRCode(container, {
            text: joinUrl,
            width: 240,
            height: 240,
            colorDark: "#080c14",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
          });
          dashboardQrGenerated = true;
        }
      }
    });
  }

  if (btnCloseProjModal) {
    btnCloseProjModal.addEventListener('click', () => {
      if (projectorQrModal) projectorQrModal.classList.remove('active');
    });
  }

  // Firebase Config Modal Logic
  const btnFirebaseConfig = document.getElementById('btn-firebase-config');
  const firebaseModal = document.getElementById('firebase-modal');
  const btnCloseFbModal = document.getElementById('btn-close-fb-modal');
  const formFirebaseConfig = document.getElementById('form-firebase-config');

  if (btnFirebaseConfig) {
    btnFirebaseConfig.addEventListener('click', () => {
      const cfg = CONFIG.getFirebaseConfig();
      if (document.getElementById('fb-api-key')) document.getElementById('fb-api-key').value = cfg.apiKey || '';
      if (document.getElementById('fb-auth-domain')) document.getElementById('fb-auth-domain').value = cfg.authDomain || '';
      if (document.getElementById('fb-project-id')) document.getElementById('fb-project-id').value = cfg.projectId || '';
      if (document.getElementById('fb-app-id')) document.getElementById('fb-app-id').value = cfg.appId || '';
      if (firebaseModal) firebaseModal.classList.add('active');
    });
  }

  if (btnCloseFbModal) {
    btnCloseFbModal.addEventListener('click', () => {
      if (firebaseModal) firebaseModal.classList.remove('active');
    });
  }

  if (formFirebaseConfig) {
    formFirebaseConfig.addEventListener('submit', (e) => {
      e.preventDefault();
      const apiKey = document.getElementById('fb-api-key').value.trim();
      const authDomain = document.getElementById('fb-auth-domain').value.trim();
      const projectId = document.getElementById('fb-project-id').value.trim();
      const appId = document.getElementById('fb-app-id').value.trim();

      const newCfg = {
        apiKey: apiKey,
        authDomain: authDomain || `${projectId}.firebaseapp.com`,
        projectId: projectId,
        storageBucket: `${projectId}.appspot.com`,
        messagingSenderId: "1234567890",
        appId: appId
      };

      CONFIG.setFirebaseConfig(newCfg);
      if (firebaseModal) firebaseModal.classList.remove('active');
      showToast('🔥 Firebase Live Cloud Settings Saved! Reloading...', 'success');
      setTimeout(() => location.reload(), 1500);
    });
  }

  function showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  }
});
