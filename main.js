// ============================================================
//  MAIN.JS — Bootstraps the app, routes, events
// ============================================================

const GAME_RENDERERS = {
  pasapalabra: { title: '🔤 PASAPALABRA', fn: renderPasapalabra },
  boton:       { title: '🔘 EL BOTÓN',    fn: renderBoton },
  ahorcado:    { title: '🧩 AHORCADO',    fn: renderAhorcado },
  cancion:     { title: '🎤 CANCIÓN',     fn: renderCancion },
  'pelicula-emoji': { title: '🎬 PELÍCULA / SERIE', fn: renderPeliculaEmoji },
  'pelicula-imgs':  { title: '🖼️ ADIVINAR PELÍCULA', fn: renderPeliculaImgs },
  memoria:     { title: '🧠 MEMORIA',     fn: renderMemoria },
  precio:      { title: '🔢 PRECIO JUSTO', fn: renderPrecio },
};

// ---- SETUP SCREEN ----
(function initSetup() {
  let count = 4;
  const minC = 2, maxC = 8;
  const display = document.getElementById('team-count-display');
  const inputs = document.getElementById('team-inputs');

  function updateInputs() {
    display.textContent = count;
    inputs.innerHTML = Array.from({ length: count }, (_, i) => `
      <div class="team-input-row">
        <span class="team-emoji">${TEAM_EMOJIS[i]}</span>
        <input type="text" id="team-name-${i}" placeholder="Equipo ${i+1}" maxlength="20"/>
      </div>`).join('');
  }

  document.getElementById('btn-minus').addEventListener('click', () => {
    if (count > minC) { count--; updateInputs(); }
  });
  document.getElementById('btn-plus').addEventListener('click', () => {
    if (count < maxC) { count++; updateInputs(); }
  });

  document.getElementById('btn-start-setup').addEventListener('click', () => {
    const names = Array.from({ length: count }, (_, i) => {
      const v = document.getElementById(`team-name-${i}`).value.trim();
      return v || `Equipo ${i+1}`;
    });
    initTeams(names);
    renderScoreboard();
    showScreen('screen-hub');
  });

  updateInputs();
})();

// ---- HUB ----
document.querySelectorAll('.game-card').forEach(card => {
  card.addEventListener('click', () => {
    const game = card.dataset.game;
    const def = GAME_RENDERERS[game];
    if (!def) return;
    state.currentGame = game;
    document.getElementById('current-game-title').textContent = def.title;
    renderTopbarScores();
    document.getElementById('game-content').innerHTML = '';
    def.fn();
    showScreen('screen-game');
  });
});

document.getElementById('btn-final-ranking').addEventListener('click', () => {
  renderFinalRanking();
  showScreen('screen-ranking');
});

// ---- GAME BACK ----
document.getElementById('btn-back').addEventListener('click', () => {
  renderScoreboard();
  showScreen('screen-hub');
});

// ---- RANKING BACK ----
document.getElementById('btn-back-hub').addEventListener('click', () => {
  renderScoreboard();
  showScreen('screen-hub');
});

// ---- MODAL ----
document.getElementById('modal-confirm').addEventListener('click', () => {
  if (_modalRanking.length === 0) {
    showToast('⚠ Seleccioná al menos un equipo');
    return;
  }
  awardRanked(_modalRanking);
  renderScoreboard();
  renderTopbarScores();
  showToast('✅ Puntos asignados correctamente');
  closeModal();
  if (_modalCallback) _modalCallback(_modalRanking);
});

document.getElementById('modal-cancel').addEventListener('click', closeModal);
document.getElementById('modal-points').addEventListener('click', (e) => {
  if (e.target === document.getElementById('modal-points')) closeModal();
});

function renderTopbarScores() {
  const tb = document.getElementById('topbar-scores');
  if (tb) {
    tb.innerHTML = state.teams.map(t =>
      `<div class="mini-score">${t.emoji} ${t.name}: <strong>${t.score}</strong></div>`
    ).join('');
  }
}

// ---- START ----
showScreen('screen-setup');
