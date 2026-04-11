// ============================================================
//  UI.JS — Screen management, scoreboard, modal
// ============================================================

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function renderScoreboard() {
  const sorted = getSortedTeams();

  // Mini header scores
  const mini = document.getElementById('hub-scores-mini');
  if (mini) {
    mini.innerHTML = sorted.map(t =>
      `<div class="mini-score">${t.emoji} ${t.name} <strong>${t.score}</strong></div>`
    ).join('');
  }

  // Full scoreboard
  const full = document.getElementById('scoreboard-full');
  if (full) {
    const medals = ['🥇','🥈','🥉'];
    full.innerHTML = sorted.map((t, i) =>
      `<div class="score-row ${i===0?'first':''}">
        <div class="score-rank">${medals[i] || (i+1)}</div>
        <div class="score-emoji">${t.emoji}</div>
        <div class="score-name">${t.name}</div>
        <div class="score-pts">${t.score}</div>
      </div>`
    ).join('');
  }

  // Topbar scores
  const tb = document.getElementById('topbar-scores');
  if (tb) {
    tb.innerHTML = state.teams.map((t, i) =>
      `<div class="mini-score">${t.emoji} <strong>${t.score}</strong></div>`
    ).join('');
  }
}

function renderFinalRanking() {
  const sorted = getSortedTeams();

  const podium = document.getElementById('final-podium');
  const list = document.getElementById('final-list');
  const medals = ['🥇','🥈','🥉'];
  const pClasses = ['p1','p2','p3'];

  podium.innerHTML = sorted.slice(0,3).map((t, i) =>
    `<div class="podium-block ${pClasses[i]}">
      <div class="podium-medal">${medals[i]}</div>
      <div class="podium-emoji">${t.emoji}</div>
      <div class="podium-name">${t.name}</div>
      <div class="podium-pts">${t.score} pts</div>
    </div>`
  ).join('');

  list.innerHTML = sorted.slice(3).map((t, i) =>
    `<div class="final-row">
      <div class="final-pos">${i+4}</div>
      <div class="final-emoji">${t.emoji}</div>
      <div class="final-name">${t.name}</div>
      <div class="final-pts">${t.score}</div>
    </div>`
  ).join('');
}

// ---- MODAL for point awarding ----
let _modalRanking = [];
let _modalCallback = null;

function openPointsModal(title, desc, callback) {
  _modalRanking = [];
  _modalCallback = callback;
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-desc').textContent = desc || 'Seleccioná el orden de llegada (1°, 2°, 3°...)';

  const list = document.getElementById('modal-team-list');
  list.innerHTML = state.teams.map((t, i) =>
    `<button class="modal-team-btn" data-idx="${i}">
      <span>${t.emoji} ${t.name}</span>
      <span class="score-pts" style="font-size:1rem">${t.score} pts</span>
    </button>`
  ).join('');

  list.querySelectorAll('.modal-team-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.idx);
      const pos = _modalRanking.indexOf(idx);
      if (pos !== -1) {
        _modalRanking.splice(pos, 1);
      } else {
        _modalRanking.push(idx);
      }
      updateModalUI();
    });
  });

  document.getElementById('modal-points').classList.remove('hidden');
  updateModalUI();
}

function updateModalUI() {
  const btns = document.querySelectorAll('.modal-team-btn');
  btns.forEach(btn => {
    const idx = parseInt(btn.dataset.idx);
    const pos = _modalRanking.indexOf(idx);
    btn.classList.toggle('selected', pos !== -1);
    const badge = btn.querySelector('.rank-badge');
    if (badge) badge.remove();
    if (pos !== -1) {
      const b = document.createElement('span');
      b.className = 'rank-badge';
      b.textContent = pos + 1;
      btn.prepend(b);
    }
  });
}

function closeModal() {
  document.getElementById('modal-points').classList.add('hidden');
  _modalCallback = null;
}

// ---- TOAST ----
let _toastTimer = null;
function showToast(msg, duration = 2500) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  if (_toastTimer) clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => t.classList.add('hidden'), duration);
}
