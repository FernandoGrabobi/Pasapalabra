// ============================================================
//  CANCION.JS — Reconocer canción
// ============================================================

let cancionState = { phase:'setup', timerVal:5, interval:null, revealed:false };

function renderCancion() {
  cancionState = { phase:'setup', timerVal:5, interval:null, revealed:false };
  const gc = document.getElementById('game-content');
  gc.innerHTML = `
    <div class="cancion-wrap">
      <div class="cancion-setup" id="can-setup">
        <h3 style="font-family:var(--font-title);color:var(--gold);letter-spacing:.1em">🎤 RECONOCER CANCIÓN</h3>
        <p style="color:var(--text-dim)">El admin pone la canción y configura el tiempo. Los equipos deben adivinar antes de que termine.</p>
        <label style="color:var(--text-dim);font-size:.9rem">NOMBRE DE LA CANCIÓN (solo lo ve el admin)</label>
        <input id="can-song" placeholder="Nombre de la canción..."/>
        <label style="color:var(--text-dim);font-size:.9rem">ARTISTA (opcional)</label>
        <input id="can-artist" placeholder="Artista..."/>
        <label style="color:var(--text-dim);font-size:.9rem">SEGUNDOS DE ESCUCHA</label>
        <div style="display:flex;gap:0.75rem;align-items:center">
          ${[3,5,10,15,30].map(s =>
            `<button class="pp-team-btn ${s===5?'active':''}" data-sec="${s}">${s}s</button>`
          ).join('')}
        </div>
        <button class="btn-primary" id="can-start-btn" style="max-width:300px">▶ INICIAR CUENTA REGRESIVA</button>
      </div>
      <div id="can-play" style="display:none;text-align:center">
        <div class="cancion-icon">🎵</div>
        <div class="cancion-timer-big" id="can-timer">5</div>
        <div class="cancion-reveal" id="can-reveal" style="display:none"></div>
        <div style="display:flex;gap:1rem;justify-content:center;margin-top:1.5rem;flex-wrap:wrap" id="can-reveal-btns"></div>
        <button class="btn-danger" id="can-award-btn" style="max-width:300px;margin:1rem auto;display:block">🏆 ASIGNAR PUNTOS</button>
        <button class="btn-secondary" id="can-restart-btn">↺ NUEVA CANCIÓN</button>
      </div>
    </div>`;

  let chosenSec = 5;
  document.querySelectorAll('[data-sec]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-sec]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      chosenSec = parseInt(btn.dataset.sec);
    });
  });

  document.getElementById('can-start-btn').addEventListener('click', () => {
    cancionState.timerVal = chosenSec;
    cancionState.revealed = false;
    document.getElementById('can-setup').style.display = 'none';
    document.getElementById('can-play').style.display = 'block';
    document.getElementById('can-timer').textContent = chosenSec;
    document.getElementById('can-reveal').style.display = 'none';
    canRunTimer(chosenSec, document.getElementById('can-song').value, document.getElementById('can-artist').value);
  });

  document.getElementById('can-award-btn').addEventListener('click', () => {
    openPointsModal('CANCIÓN - ASIGNAR PUNTOS', 'Seleccioná los equipos en orden de quien adivinó');
  });
  document.getElementById('can-restart-btn').addEventListener('click', renderCancion);
}

function canRunTimer(sec, song, artist) {
  let t = sec;
  const timerEl = document.getElementById('can-timer');
  if (cancionState.interval) clearInterval(cancionState.interval);
  cancionState.interval = setInterval(() => {
    t--;
    timerEl.textContent = t;
    if (t <= 0) {
      clearInterval(cancionState.interval);
      // Reveal
      const rev = document.getElementById('can-reveal');
      rev.style.display = 'block';
      rev.innerHTML = song
        ? `🎵 <strong>${song}</strong>${artist ? ` — ${artist}` : ''}`
        : '(Nombre no ingresado)';
      timerEl.textContent = '⏰';
    }
  }, 1000);
}
