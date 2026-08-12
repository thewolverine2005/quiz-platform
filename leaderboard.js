/* ==========================================================================
   LEADERBOARD & AUTOMATED TIEBREAKER RESOLUTION ENGINE
   ========================================================================== */

class LeaderboardManager {
  /**
   * Sorts participants using a 4-tier Tie-Breaker Algorithm:
   * Tier 1: Total Score Points (Base Marks + Speed Bonus < 15s) (Highest wins)
   * Tier 2: Completion Speed (Fastest total time in seconds wins)
   * Tier 3: Accuracy / Correct Count (Highest number of correct answers wins)
   * Tier 4: Timestamp (Earliest join time wins)
   */
  static getRankedParticipants(participantsObj) {
    if (!participantsObj) return [];

    const list = Object.values(participantsObj).map(p => {
      const answers = Object.values(p.answers || {});
      const totalSpeed = answers.reduce((sum, a) => sum + (a.timeSpent || 0), 0);
      const correctCount = answers.filter(a => a.correct).length;
      const speedBonusPoints = answers.reduce((sum, a) => sum + (a.speedBonus || 0), 0);

      return {
        ...p,
        totalSpeed: parseFloat(totalSpeed.toFixed(2)),
        correctCount: correctCount,
        speedBonusPoints: speedBonusPoints,
        phone: p.phone || p.hometown || p.roll || 'N/A',
        hometown: p.phone || p.hometown || p.roll || 'N/A',
        eliminated: p.eliminated || false
      };
    });

    // 4-Tier Tie-Breaker Sorting Engine
    list.sort((a, b) => {
      // Tier 0: Active participants first, eliminated last
      if (a.eliminated !== b.eliminated) {
        return a.eliminated ? 1 : -1;
      }
      // Tier 1: Score
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      // Tier 2: Speed (Ascending - lower seconds is faster)
      if (a.totalSpeed !== b.totalSpeed) {
        return a.totalSpeed - b.totalSpeed;
      }
      // Tier 3: Correct Count (Descending)
      if (b.correctCount !== a.correctCount) {
        return b.correctCount - a.correctCount;
      }
      // Tier 4: Join Timestamp (Ascending)
      return (a.joinedAt || 0) - (b.joinedAt || 0);
    });

    return list.map((item, index) => {
      const isTiedWithPrev = index > 0 && list[index - 1].score === item.score;
      const isTiedWithNext = index < list.length - 1 && list[index + 1].score === item.score;
      const isTieResolvedBySpeed = isTiedWithPrev || isTiedWithNext;

      return {
        ...item,
        rank: index + 1,
        isTieResolvedBySpeed: isTieResolvedBySpeed
      };
    });
  }

  static renderLeaderboardTable(containerEl, rankedList) {
    if (!containerEl) return;

    if (rankedList.length === 0) {
      containerEl.innerHTML = `
        <tr>
          <td colspan="6" class="text-center" style="padding: 40px; color: var(--text-muted);">
            No participants joined yet.
          </td>
        </tr>`;
      return;
    }

    containerEl.innerHTML = rankedList.map(player => `
      <tr style="${player.eliminated ? 'opacity: 0.6; background: rgba(239, 68, 68, 0.05);' : ''}">
        <td>
          <span class="badge ${player.eliminated ? 'badge-danger' : player.rank === 1 ? 'badge-warning' : player.rank <= 3 ? 'badge-primary' : 'badge-secondary'}">
            ${player.eliminated ? 'OUT' : '#' + player.rank}
          </span>
          ${player.isTieResolvedBySpeed && !player.eliminated ? '<span title="Tiebreaker: Resolved by speed & accuracy" style="font-size:0.75rem; margin-left:4px;">⏱️</span>' : ''}
        </td>
        <td>
          <strong>${player.avatar || '🎓'} ${player.name}</strong>
          ${player.eliminated ? '<span class="badge badge-danger" style="font-size:0.65rem; margin-left:6px;">⛔ Disqualified</span>' : ''}
        </td>
        <td>📞 ${player.phone || player.hometown || 'N/A'}</td>
        <td>${player.dept}</td>
        <td>
          <strong style="color: var(--accent-gold); font-size: 1.1rem;">${player.score} pts</strong>
          ${player.speedBonusPoints > 0 ? `<div style="font-size:0.72rem; color:var(--success);">+${player.speedBonusPoints} speed bonus</div>` : ''}
        </td>
        <td>${player.totalSpeed}s</td>
      </tr>
    `).join('');
  }
}
