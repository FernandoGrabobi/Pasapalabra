// ============================================================
//  PASAPALABRA.JS
// ============================================================

const PP_DEFAULT_QUESTIONS = [
  { l:'A', q:'Animal marino con tentáculos que puede cambiar de color.' },
  { l:'B', q:'Instrumento de viento de metal que usan las bandas de música.' },
  { l:'C', q:'País sudamericano cuya capital es Bogotá.' },
  { l:'D', q:'Proceso de dividir un número entre otro.' },
  { l:'E', q:'Planeta más cercano al sol.' },
  { l:'F', q:'Deporte olímpico que combina esgrima, equitación, tiro, natación y atletismo.' },
  { l:'G', q:'Animal marsupial que lleva a sus crías en una bolsa.' },
  { l:'H', q:'Ciencia que estudia el pasado de la humanidad.' },
  { l:'I', q:'Isla más grande del mundo, cubierta de hielo.' },
  { l:'J', q:'Piedra preciosa verde muy valorada en Asia.' },
  { l:'K', q:'Arte marcial japonés que usa cinturones de colores.' },
  { l:'L', q:'Animal felino de melena que es el rey de la sabana.' },
  { l:'M', q:'Satélite natural de la Tierra.' },
  { l:'N', q:'Fuerza invisible que hace que los objetos caigan al suelo.' },
  { l:'Ñ', q:'Año que en español se dice "dos mil..." y termina en ñoño.' },
  { l:'O', q:'Sentido que usamos para escuchar.' },
  { l:'P', q:'País europeo cuya capital es París.' },
  { l:'Q', q:'En química, persona experta en las propiedades de la materia.' },
  { l:'R', q:'Capital de Italia, también llamada la Ciudad Eterna.' },
  { l:'S', q:'Sistema formado por el Sol y todos los planetas que lo orbitan.' },
  { l:'T', q:'Instrumento de cuerda con 6 cuerdas muy popular en la música.' },
  { l:'U', q:'País de América del Sur también conocido como la Banda Oriental.' },
  { l:'V', q:'Montaña que puede arrojar lava y cenizas.' },
  { l:'W', q:'Deporte de raqueta jugado sobre una mesa.' },
  { l:'X', q:'Instrumento de percusión con láminas de metal, parecido al marimba.' },
  { l:'Y', q:'Río más largo de Sudamérica.' },
  { l:'Z', q:'Fruta tropical de color amarillo que crece en racimos.' },
];

const LETTERS = PP_DEFAULT_QUESTIONS.map(q => q.l);

function ppBuildGame(teamIdx) {
  const team = state.teams[teamIdx];
  return {
    teamIdx,
    teamName: team.name,
    questions: PP_DEFAULT_QUESTIONS.map(q => ({ ...q, status: 'pending' })),
    currentIdx: null,
    correct: 0,
    wrong: 0,
    timeLeft: 150,
    running: false,
    interval: null,
  };
}

const ppGames = {}; // keyed by teamIdx
let ppActiveTeam = null;

function renderPasapalabra() {
  const gc = document.getElementById('game-content');
  gc.innerHTML = `
    <div class="pasapalabra-wrap">
      <div class="pp-team-select" id="pp-team-select"></div>
      <div id="pp-main" style="display:none">
        <div class="pp-status">
          <div class="pp-stat"><div class="pp-stat-val" id="pp-correct" style="color:var(--green)">0</div><div class="pp-stat-lbl">✔ CORRECTAS</div></div>
          <div class="pp-stat"><div class="pp-stat-val pp-timer" id="pp-timer">2:30</div><div class="pp-stat-lbl">⏱ TIEMPO</div></div>
          <div class="pp-stat"><div class="pp-stat-val" id="pp-wrong" style="color:var(--red)">0</div><div class="pp-stat-lbl">✘ ERRORES</div></div>
        </div>
        <div class="pp-rosco-area" id="pp-rosco"></div>
        <div class="pp-question-box" id="pp-question-box">
          <div style="color:var(--text-dim);text-align:center">Hacé clic en una letra del rosco para comenzar</div>
        </div>
        <div class="pp-controls">
          <button class="pp-ctrl-btn" id="pp-start-btn">▶ INICIAR TIEMPO</button>
          <button class="pp-ctrl-btn" id="pp-pause-btn">⏸ PAUSAR</button>
          <button class="pp-ctrl-btn" id="pp-award-btn">🏆 ASIGNAR PUNTOS</button>
        </div>
      </div>
    </div>`;

  // Team selector
  const sel = document.getElementById('pp-team-select');
  state.teams.forEach((t, i) => {
    const btn = document.createElement('button');
    btn.className = 'pp-team-btn' + (i === 0 ? ' active' : '');
    btn.textContent = `${t.emoji} ${t.name}`;
    btn.dataset.idx = i;
    btn.addEventListener('click', () => ppSelectTeam(i));
    sel.appendChild(btn);
    if (!ppGames[i]) ppGames[i] = ppBuildGame(i);
  });

  ppSelectTeam(0);

  document.getElementById('pp-start-btn').addEventListener('click', ppStartTimer);
  document.getElementById('pp-pause-btn').addEventListener('click', ppPauseTimer);
  document.getElementById('pp-award-btn').addEventListener('click', () => {
    openPointsModal('PASAPALABRA - ASIGNAR PUNTOS',
      'Seleccioná los equipos de mejor a peor resultado');
  });
}

function ppSelectTeam(idx) {
  ppActiveTeam = idx;
  document.querySelectorAll('.pp-team-btn').forEach(b => {
    b.classList.toggle('active', parseInt(b.dataset.idx) === idx);
  });
  document.getElementById('pp-main').style.display = 'block';
  ppRenderRosco();
  ppUpdateStats();
}

function ppRenderRosco() {
  const g = ppGames[ppActiveTeam];
  const rosco = document.getElementById('pp-rosco');
  const SIZE = rosco.offsetWidth || 480;
  const CX = SIZE / 2, CY = SIZE / 2, R = SIZE * 0.43;
  const N = LETTERS.length;

  rosco.innerHTML = `<svg viewBox="0 0 ${SIZE} ${SIZE}" style="position:absolute;inset:0;width:100%;height:100%">
    <circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="rgba(255,215,0,0.1)" stroke-width="2"/>
  </svg>`;

  g.questions.forEach((q, i) => {
    const angle = (2 * Math.PI * i / N) - Math.PI / 2;
    const x = CX + R * Math.cos(angle);
    const y = CY + R * Math.sin(angle);
    const cell = document.createElement('div');
    cell.className = 'pp-letter-cell';
    cell.textContent = q.l;
    cell.style.left = x + 'px';
    cell.style.top = y + 'px';

    if (q.status === 'correct') cell.classList.add('correct');
    else if (q.status === 'wrong') cell.classList.add('wrong');
    else if (q.status === 'passed') cell.classList.add('passed');
    else if (g.currentIdx === i) cell.classList.add('active');

    cell.addEventListener('click', () => ppShowQuestion(i));
    rosco.appendChild(cell);
  });
}

function ppShowQuestion(idx) {
  const g = ppGames[ppActiveTeam];
  const q = g.questions[idx];
  g.currentIdx = idx;
  ppRenderRosco();

  const box = document.getElementById('pp-question-box');
  const colorMap = { correct:'var(--green)', wrong:'var(--red)', passed:'var(--gold2)', pending:'var(--text)' };
  box.innerHTML = `
    <div style="display:flex;gap:1rem;align-items:center">
      <div class="pp-q-letter">${q.l}</div>
      <div class="pp-q-text">${q.q}</div>
    </div>
    <div class="pp-q-buttons">
      <button class="pp-q-btn pp-btn-correct" id="pp-ans-ok">✔ CORRECTA</button>
      <button class="pp-q-btn pp-btn-wrong" id="pp-ans-wrong">✘ INCORRECTA</button>
      <button class="pp-q-btn pp-btn-pass" id="pp-ans-pass">⏭ PASAR</button>
    </div>`;

  document.getElementById('pp-ans-ok').addEventListener('click', () => ppAnswer(idx, 'correct'));
  document.getElementById('pp-ans-wrong').addEventListener('click', () => ppAnswer(idx, 'wrong'));
  document.getElementById('pp-ans-pass').addEventListener('click', () => ppAnswer(idx, 'passed'));
}

function ppAnswer(idx, status) {
  const g = ppGames[ppActiveTeam];
  g.questions[idx].status = status;
  g.currentIdx = null;
  g.correct = g.questions.filter(q => q.status === 'correct').length;
  g.wrong = g.questions.filter(q => q.status === 'wrong').length;
  ppRenderRosco();
  ppUpdateStats();
  document.getElementById('pp-question-box').innerHTML =
    `<div style="color:var(--text-dim);text-align:center">Seleccioná la próxima letra</div>`;
}

function ppUpdateStats() {
  const g = ppGames[ppActiveTeam];
  const el = n => document.getElementById(n);
  if (el('pp-correct')) el('pp-correct').textContent = g.correct;
  if (el('pp-wrong')) el('pp-wrong').textContent = g.wrong;
  const m = Math.floor(g.timeLeft / 60);
  const s = String(g.timeLeft % 60).padStart(2, '0');
  if (el('pp-timer')) el('pp-timer').textContent = `${m}:${s}`;
}

function ppStartTimer() {
  const g = ppGames[ppActiveTeam];
  if (g.running) return;
  g.running = true;
  g.interval = setInterval(() => {
    g.timeLeft--;
    ppUpdateStats();
    if (g.timeLeft <= 0) {
      clearInterval(g.interval);
      g.running = false;
      showToast('⏰ ¡Tiempo agotado!');
    }
  }, 1000);
}

function ppPauseTimer() {
  const g = ppGames[ppActiveTeam];
  if (!g.running) return;
  g.running = false;
  clearInterval(g.interval);
}
