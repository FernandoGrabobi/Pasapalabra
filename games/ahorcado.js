// ============================================================
//  AHORCADO.JS
// ============================================================

const AHORCADO_WORDS = [
  'COMPUTADORA','ELEFANTE','AVENTURA','PIRÁMIDE','TELESCOPIO',
  'MARIPOSA','DINOSAURIO','REVOLUCIÓN','BIBLIOTECA','CHOCOLATE',
  'FOTOGRAFÍA','MONTAÑA','CONTINENTE','UNIVERSO','LABORATORIO',
  'TROMPETA','SUBMARINO','CASTILLO','FANTASMA','LABERINTO'
];

let ahState = {
  word: '',
  guessed: [],
  errors: 0,
  maxErrors: 6,
  phase: 'setup', // setup | playing | over
  playingTeam: null,
};

const HANG_PARTS = [
  // head
  `<circle cx="200" cy="60" r="20" stroke="currentColor" stroke-width="4" fill="none"/>`,
  // body
  `<line x1="200" y1="80" x2="200" y2="160" stroke="currentColor" stroke-width="4"/>`,
  // left arm
  `<line x1="200" y1="100" x2="160" y2="130" stroke="currentColor" stroke-width="4"/>`,
  // right arm
  `<line x1="200" y1="100" x2="240" y2="130" stroke="currentColor" stroke-width="4"/>`,
  // left leg
  `<line x1="200" y1="160" x2="160" y2="200" stroke="currentColor" stroke-width="4"/>`,
  // right leg
  `<line x1="200" y1="160" x2="240" y2="200" stroke="currentColor" stroke-width="4"/>`,
];

function renderAhorcado() {
  ahState = { word:'', guessed:[], errors:0, maxErrors:6, phase:'setup', playingTeam:null };

  const gc = document.getElementById('game-content');
  gc.innerHTML = `
    <div class="ahorcado-wrap">
      <div class="ahorcado-setup" id="ah-setup">
        <h3 style="font-family:var(--font-title);color:var(--gold);letter-spacing:.1em">CONFIGURAR JUEGO</h3>
        <div style="display:flex;flex-direction:column;gap:0.5rem">
          <label style="color:var(--text-dim);font-size:.9rem">EQUIPO QUE ADIVINA</label>
          <div class="ahorcado-team-select" id="ah-team-sel"></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:0.5rem">
          <label style="color:var(--text-dim);font-size:.9rem">PALABRA (opcional — dejá vacío para aleatoria)</label>
          <input id="ah-word-input" placeholder="Escribí la palabra secreta..." style="text-transform:uppercase"/>
        </div>
        <button class="btn-primary" id="ah-start-btn" style="max-width:320px">▶ COMENZAR</button>
      </div>
      <div class="ahorcado-game" id="ah-game" style="display:none">
        <svg class="hangman-svg" viewBox="0 0 300 240" width="260">
          <line x1="20" y1="230" x2="280" y2="230" stroke="currentColor" stroke-width="4"/>
          <line x1="60" y1="230" x2="60" y2="20" stroke="currentColor" stroke-width="4"/>
          <line x1="60" y1="20" x2="200" y2="20" stroke="currentColor" stroke-width="4"/>
          <line x1="200" y1="20" x2="200" y2="40" stroke="currentColor" stroke-width="4"/>
          <g id="ah-hang-parts" color="var(--red)"></g>
        </svg>
        <div class="word-blanks" id="ah-blanks"></div>
        <div id="ah-result" class="ahorcado-result"></div>
        <div class="keyboard" id="ah-keyboard"></div>
        <button class="btn-danger" id="ah-reveal-btn" style="max-width:300px;margin-top:0.5rem">👁 REVELAR PALABRA</button>
        <button class="btn-danger" id="ah-award-btn" style="max-width:300px">🏆 ASIGNAR PUNTOS</button>
        <button class="btn-secondary" id="ah-restart-btn">↺ NUEVA PARTIDA</button>
      </div>
    </div>`;

  // Team selector
  const sel = document.getElementById('ah-team-sel');
  state.teams.forEach((t, i) => {
    const btn = document.createElement('button');
    btn.className = 'pp-team-btn';
    btn.textContent = `${t.emoji} ${t.name}`;
    btn.dataset.idx = i;
    btn.addEventListener('click', () => {
      ahState.playingTeam = i;
      sel.querySelectorAll('.pp-team-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
    sel.appendChild(btn);
  });

  document.getElementById('ah-start-btn').addEventListener('click', ahStart);
}

function ahStart() {
  const input = document.getElementById('ah-word-input').value.trim().toUpperCase().replace(/[^A-ZÁÉÍÓÚÑÜ]/g,'');
  ahState.word = input || AHORCADO_WORDS[Math.floor(Math.random() * AHORCADO_WORDS.length)];
  ahState.guessed = [];
  ahState.errors = 0;
  ahState.phase = 'playing';

  document.getElementById('ah-setup').style.display = 'none';
  document.getElementById('ah-game').style.display = 'flex';

  ahRenderBlanks();
  ahRenderKeyboard();
  ahRenderHangman();

  document.getElementById('ah-reveal-btn').addEventListener('click', () => {
    document.getElementById('ah-result').innerHTML =
      `<span style="color:var(--text-dim)">La palabra era: <strong style="color:var(--gold)">${ahState.word}</strong></span>`;
  });
  document.getElementById('ah-award-btn').addEventListener('click', () => {
    openPointsModal('AHORCADO - ASIGNAR PUNTOS', 'Seleccioná los equipos en orden de resultado');
  });
  document.getElementById('ah-restart-btn').addEventListener('click', renderAhorcado);
}

function ahRenderBlanks() {
  const blanks = document.getElementById('ah-blanks');
  blanks.innerHTML = ahState.word.split('').map(l =>
    `<div class="letter-blank ${ahState.guessed.includes(l) || l===' ' ? 'revealed' : ''}">
      ${ahState.guessed.includes(l) || l===' ' ? l : ''}
    </div>`
  ).join('');
}

function ahRenderKeyboard() {
  const kb = document.getElementById('ah-keyboard');
  const letters = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');
  kb.innerHTML = letters.map(l => {
    const guessed = ahState.guessed.includes(l);
    const inWord = ahState.word.includes(l);
    let cls = 'key-btn';
    if (guessed) cls += inWord ? ' key-correct' : ' key-wrong';
    return `<button class="${cls}" data-l="${l}" ${guessed || ahState.phase!=='playing' ? 'disabled' : ''}>${l}</button>`;
  }).join('');
  kb.querySelectorAll('.key-btn:not(:disabled)').forEach(btn =>
    btn.addEventListener('click', () => ahGuess(btn.dataset.l))
  );
}

function ahGuess(letter) {
  if (ahState.phase !== 'playing') return;
  ahState.guessed.push(letter);

  if (!ahState.word.includes(letter)) {
    ahState.errors++;
    ahRenderHangman();
  }

  ahRenderBlanks();
  ahRenderKeyboard();

  // Check win
  const allRevealed = ahState.word.split('').every(l => ahState.guessed.includes(l));
  if (allRevealed) {
    ahState.phase = 'won';
    document.getElementById('ah-result').innerHTML = `<span style="color:var(--green)">🎉 ¡ADIVINARON! La palabra era <strong>${ahState.word}</strong></span>`;
    showToast('🎉 ¡Bien hecho!');
  } else if (ahState.errors >= ahState.maxErrors) {
    ahState.phase = 'lost';
    document.getElementById('ah-result').innerHTML =
      `<span style="color:var(--red)">💀 ¡Se quedaron sin intentos! La palabra era <strong>${ahState.word}</strong></span>`;
    showToast('💀 ¡Ahorcado!');
  }
}

function ahRenderHangman() {
  const parts = document.getElementById('ah-hang-parts');
  parts.innerHTML = HANG_PARTS.slice(0, ahState.errors).join('');
}
