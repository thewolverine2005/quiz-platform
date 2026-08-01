/* ==========================================================================
   LEADERBOARD & RANKING LOGIC
   ========================================================================== */

class LeaderboardManager {
  static getRankedParticipants(participantsObj) {
    if (!participantsObj) return [];

    const list = Object.values(participantsObj).map(p => {
      const totalSpeed = Object.values(p.answers || {}).reduce((sum, a) => sum + (a.timeSpent || 0), 0);
      return {
        ...p,
        totalSpeed: parseFloat(totalSpeed.toFixed(2))
      };
    });

    list.sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return a.totalSpeed - b.totalSpeed;
    });

    return list.map((item, index) => ({
      ...item,
      rank: index + 1
    }));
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
      <tr>
        <td>
          <span class="badge ${player.rank === 1 ? 'badge-warning' : player.rank <= 3 ? 'badge-primary' : 'badge-secondary'}">
            #${player.rank}
          </span>
        </td>
        <td>
          <strong>${player.avatar || '🎓'} ${player.name}</strong>
        </td>
        <td>${player.roll || 'N/A'}</td>
        <td>${player.dept || 'N/A'}</td>
        <td><strong style="color: var(--accent-gold); font-size: 1.1rem;">${player.score} pts</strong></td>
        <td>${player.totalSpeed}s</td>
      </tr>
    `).join('');
  }
}
