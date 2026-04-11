// ============================================================
//  STATE.JS — Global state management
// ============================================================

const TEAM_EMOJIS = ['🦁','🐯','🦅','🐲','🦊','🐺','🦈','🦋'];

const POINTS = {
  win: 10,
  second: 5,
  third: 4,
  participation: 2
};

const state = {
  teams: [],          // [{name, emoji, score}]
  currentGame: null,
  roundHistory: [],   // [{game, results}]
};

function initTeams(names) {
  state.teams = names.map((n, i) => ({
    name: n.trim() || `Equipo ${i+1}`,
    emoji: TEAM_EMOJIS[i],
    score: 0
  }));
}

function addPoints(teamIndex, pts) {
  if (teamIndex < 0 || teamIndex >= state.teams.length) return;
  state.teams[teamIndex].score += pts;
}

function awardRanked(ranking) {
  // ranking = array of team indexes in order [1st, 2nd, 3rd, ...]
  const ptMap = [POINTS.win, POINTS.second, POINTS.third, POINTS.participation];
  ranking.forEach((teamIdx, pos) => {
    const pts = ptMap[pos] ?? POINTS.participation;
    addPoints(teamIdx, pts);
  });
}

function getSortedTeams() {
  return [...state.teams]
    .map((t, i) => ({ ...t, index: i }))
    .sort((a, b) => b.score - a.score);
}
