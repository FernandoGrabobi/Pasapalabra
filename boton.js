// ============================================================
//  BOTON.JS — El juego del botón (el más rápido responde)
// ============================================================

const BOTON_QUESTIONS = [
  '¿Cuál es el río más largo del mundo?',
  '¿En qué año llegó el hombre a la luna?',
  '¿Cuántos huesos tiene el cuerpo humano adulto?',
  '¿Cuál es el país más grande del mundo?',
  '¿Qué planeta es conocido como el planeta rojo?',
  '¿Cuántos lados tiene un hexágono?',
  '¿Cuál es el océano más grande?',
  '¿En qué continente está Egipto?',
  '¿Quién escribió Don Quijote de la Mancha?',
  '¿Cuál es la capital de Australia?',
  '¿Qué elemento es el más abundante en la corteza terrestre?',
  '¿Cuántos metros tiene un kilómetro?',
  '¿Cuál es el animal terrestre más rápido?',
  '¿En qué año comenzó la Primera Guerra Mundial?',
  '¿Qué instrumento usó Newton para descomponer la luz?',
  '¿Cuántos jugadores tiene un equipo de fútbol en cancha?',
  '¿Cuál es el hueso más largo del cuerpo?',
  '¿Qué país tiene más pyramides, Egipto o Sudán?',
  '¿Cuántos colores tiene el arcoíris?',
  '¿Cuál es el metal más ligero?',
];

let botonState = {
  questions: [],
  currentQ: 0,
  buzzedTeam: null,
  roundScores: {},
};

function renderBoton() {
  botonState.questions = [...BOTON_QUESTIONS].sort(() => Math.random() - 0.5);
  botonState.currentQ = 0;
  botonState.buzzedTeam = null;
  botonState.roundScores = {};
  state.teams.forEach((_, i) => botonState.roundScores[i] = 0);

  const gc = document.getElementById('game-content');
  gc.innerHTML = `
    <div class="boton-wrap">
      <div class="boton-score-bar" id="boton-score-bar"></div>
      <div class="boton-question" id="boton-question">Presioná el botón para comenzar una pregunta</div>
      <div id="boton-answer-area"></div>
      <div class="boton-grid" id="boton-grid"></div>
      <button class="boton-next" id="boton-next-btn">➡ SIGUIENTE PREGUNTA</button>
      <br/>
      <button class="btn-danger" id="boton-award-btn" style="max-width:400px;margin:0 auto;display:block">🏆 ASIGNAR PUNTOS AL JUEGO</button>
    </div>`;

  botonRenderGrid();
  botonRenderScoreBar();
  botonNextQ();

  document.getElementById('boton-next-btn').addEventListener('click', botonNextQ);
  document.getElementById('boton-award-btn').addEventListener('click', () => {
    openPointsModal('BOTÓN - ASIGNAR PUNTOS', 'Seleccioná los equipos de mejor a peor en este juego');
  });
}

function botonRenderGrid() {
  const grid = document.getElementById('boton-grid');
  const cols = state.teams.length <= 4 ? state.teams.length : Math.ceil(state.teams.length / 2);
  grid.style.gridTemplateColumns = `repeat(${Math.min(cols,4)}, 1fr)`;
  grid.innerHTML = '';
  state.teams.forEach((t, i) => {
    const btn = document.createElement('button');
    btn.className = 'boton-team-btn';
    btn.id = `boton-btn-${i}`;
    btn.innerHTML = `${t.emoji}<br/><span style="font-size:1rem;font-family:var(--font-body)">${t.name}</span>`;
    btn.addEventListener('click', () => botonBuzz(i));
    grid.appendChild(btn);
  });
}

function botonRenderScoreBar() {
  const bar = document.getElementById('boton-score-bar');
  bar.innerHTML = state.teams.map((t, i) =>
    `<div class="boton-score-item">${t.emoji} ${t.name}: <span id="bscore-${i}">${botonState.roundScores[i]}</span></div>`
  ).join('');
}

function botonNextQ() {
  botonState.buzzedTeam = null;
  // Reset button styles
  state.teams.forEach((_, i) => {
    const b = document.getElementById(`boton-btn-${i}`);
    if (b) { b.className = 'boton-team-btn'; b.disabled = false; }
  });
  document.getElementById('boton-answer-area').innerHTML = '';

  if (botonState.currentQ >= botonState.questions.length) {
    document.getElementById('boton-question').textContent = '🎉 ¡Se acabaron las preguntas!';
    document.getElementById('boton-next-btn').style.display = 'none';
    return;
  }
  document.getElementById('boton-question').textContent =
    botonState.questions[botonState.currentQ];
  botonState.currentQ++;
}

function botonBuzz(teamIdx) {
  if (botonState.buzzedTeam !== null) return;
  botonState.buzzedTeam = teamIdx;

  // Highlight buzzer
  const buzzed = document.getElementById(`boton-btn-${teamIdx}`);
  if (buzzed) buzzed.classList.add('buzz');

  // Disable others temporarily
  state.teams.forEach((_, i) => {
    if (i !== teamIdx) {
      const b = document.getElementById(`boton-btn-${i}`);
      if (b) b.disabled = true;
    }
  });

  // Show answer buttons
  const area = document.getElementById('boton-answer-area');
  const team = state.teams[teamIdx];
  area.innerHTML = `
    <div style="text-align:center;margin-bottom:0.5rem;font-weight:700">
      ${team.emoji} ${team.name} responde...
    </div>
    <div class="boton-answer-btns">
      <button class="boton-answer-btn boton-correct" id="boton-ok">✔ CORRECTA</button>
      <button class="boton-answer-btn boton-wrong" id="boton-wrong">✘ INCORRECTA</button>
    </div>`;

  document.getElementById('boton-ok').addEventListener('click', () => botonResult(teamIdx, true));
  document.getElementById('boton-wrong').addEventListener('click', () => botonResult(teamIdx, false));
}

function botonResult(teamIdx, correct) {
  const btn = document.getElementById(`boton-btn-${teamIdx}`);
  if (correct) {
    botonState.roundScores[teamIdx]++;
    if (btn) btn.classList.add('correct-team');
    showToast(`✔ +1 punto para ${state.teams[teamIdx].emoji} ${state.teams[teamIdx].name}`);
  } else {
    if (btn) btn.classList.add('wrong-team');
    // Re-enable others so they can answer
    state.teams.forEach((_, i) => {
      if (i !== teamIdx) {
        const b = document.getElementById(`boton-btn-${i}`);
        if (b) { b.disabled = false; }
      }
    });
    botonState.buzzedTeam = null;
    showToast(`✘ Respuesta incorrecta — otros pueden contestar`);
  }

  // Update score display
  const sc = document.getElementById(`bscore-${teamIdx}`);
  if (sc) sc.textContent = botonState.roundScores[teamIdx];

  document.getElementById('boton-answer-area').innerHTML = '';
}
