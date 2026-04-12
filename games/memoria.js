// ============================================================
//  MEMORIA.JS
// ============================================================

const ALL_OBJECTS = [
  '🍎','🚗','🏀','🎸','🌍','🦁','⌚','📚','🎩','🌈',
  '🍕','🔑','🎯','🚀','🌺','🎲','🐬','🏆','🎭','💎',
  '🌙','🎪','🦋','🎵','⚡','🌵','🐉','🎨','🏖️','🔭',
  '🍦','🎮','🦊','🌻','🎻','🐧','🍄','🏰','🎃','🦄',
];

let memState = { phase:'setup', shown:[], guesses:{}, interval:null };

function renderMemoria() {
  memState = { phase:'setup', shown:[], guesses:{}, interval:null };

  const gc = document.getElementById('game-content');
  gc.innerHTML = `
    <div class="memoria-wrap">
      <div id="mem-setup">
        <h3 style="font-family:var(--font-title);color:var(--gold);letter-spacing:.1em;margin-bottom:1rem">🧠 JUEGO DE MEMORIA</h3>
        <p style="color:var(--text-dim);margin-bottom:1rem">Se muestran objetos por 10 segundos. Luego los equipos deben recordar cuáles eran.</p>
        <label style="color:var(--text-dim);font-size:.9rem;font-weight:600">CANTIDAD DE OBJETOS A MOSTRAR</label>
        <div style="display:flex;gap:.75rem;margin:.75rem 0;flex-wrap:wrap">
          ${[5,8,10,12,15].map(n =>
            `<button class="pp-team-btn ${n===8?'active':''}" data-cnt="${n}">${n}</button>`
          ).join('')}
        </div>
        <label style="color:var(--text-dim);font-size:.9rem;font-weight:600">SEGUNDOS PARA MEMORIZAR</label>
        <div style="display:flex;gap:.75rem;margin:.75rem 0;flex-wrap:wrap">
          ${[5,10,15,20].map(n =>
            `<button class="pp-team-btn ${n===10?'active':''}" data-time="${n}">${n}s</button>`
          ).join('')}
        </div>
        <button class="btn-primary" id="mem-start-btn" style="max-width:300px;margin-top:.5rem">▶ MOSTRAR OBJETOS</button>
      </div>

      <div id="mem-show" style="display:none">
        <div style="text-align:center;margin-bottom:1rem">
          <div class="memoria-countdown" id="mem-countdown">10</div>
          <p style="color:var(--text-dim)">¡Memorizá los objetos!</p>
        </div>
        <div class="memoria-objects-grid" id="mem-objects"></div>
      </div>

      <div id="mem-guess" style="display:none">
        <h3 style="font-family:var(--font-title);color:var(--gold);letter-spacing:.1em;margin-bottom:1rem">¿QUÉ OBJETOS RECUERDAN?</h3>
        <div class="memoria-input-area">
          <input id="mem-input" placeholder="Escribí un emoji o nombre..."/>
          <button class="btn-secondary" id="mem-check-btn">VERIFICAR</button>
        </div>
        <div class="memoria-hidden" id="mem-hidden" style="margin-top:1rem"></div>
        <div style="margin-top:1rem;display:flex;gap:.75rem;flex-wrap:wrap">
          <button class="btn-danger" id="mem-reveal-btn" style="display:inline-block;width:auto;padding:.6rem 1.4rem">👁 REVELAR TODOS</button>
          <button class="btn-danger" id="mem-award-btn" style="display:inline-block;width:auto;padding:.6rem 1.4rem">🏆 ASIGNAR PUNTOS</button>
          <button class="btn-secondary" id="mem-restart-btn">↺ NUEVO JUEGO</button>
        </div>
      </div>
    </div>`;

  let chosenCnt = 8, chosenTime = 10;

  document.querySelectorAll('[data-cnt]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-cnt]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      chosenCnt = parseInt(btn.dataset.cnt);
    });
  });
  document.querySelectorAll('[data-time]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-time]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      chosenTime = parseInt(btn.dataset.time);
    });
  });

  document.getElementById('mem-start-btn').addEventListener('click', () => {
    const shuffled = [...ALL_OBJECTS].sort(() => Math.random() - 0.5);
    memState.shown = shuffled.slice(0, chosenCnt);
    memState.guesses = {};
    document.getElementById('mem-setup').style.display = 'none';
    document.getElementById('mem-show').style.display = 'block';

    const grid = document.getElementById('mem-objects');
    grid.innerHTML = memState.shown.map(o => `<div class="obj-card">${o}</div>`).join('');

    let t = chosenTime;
    document.getElementById('mem-countdown').textContent = t;
    memState.interval = setInterval(() => {
      t--;
      document.getElementById('mem-countdown').textContent = t;
      if (t <= 0) {
        clearInterval(memState.interval);
        document.getElementById('mem-show').style.display = 'none';
        document.getElementById('mem-guess').style.display = 'block';
        memRenderHidden();
      }
    }, 1000);
  });
}

function memRenderHidden() {
  const container = document.getElementById('mem-hidden');
  container.innerHTML = memState.shown.map((o, i) => {
    const g = memState.guesses[i];
    return `<div class="mem-check ${g==='found'?'found':g==='missed'?'missed':''}" id="memh-${i}">?</div>`;
  }).join('');

  document.getElementById('mem-check-btn').addEventListener('click', () => {
    const val = document.getElementById('mem-input').value.trim();
    if (!val) return;
    const found = memState.shown.findIndex((o, i) =>
      (o === val || o.includes(val)) && !memState.guesses[i]
    );
    if (found !== -1) {
      memState.guesses[found] = 'found';
      document.getElementById(`memh-${found}`).textContent = memState.shown[found];
      document.getElementById(`memh-${found}`).classList.add('found');
      showToast(`✔ ¡Correcto! ${memState.shown[found]}`);
    } else {
      showToast('✘ No encontrado o ya revelado');
    }
    document.getElementById('mem-input').value = '';
  });

  document.getElementById('mem-reveal-btn').addEventListener('click', () => {
    memState.shown.forEach((o, i) => {
      const el = document.getElementById(`memh-${i}`);
      if (el) {
        el.textContent = o;
        if (!memState.guesses[i]) el.classList.add('missed');
      }
    });
  });

  document.getElementById('mem-award-btn').addEventListener('click', () => {
    openPointsModal('MEMORIA - ASIGNAR PUNTOS', 'Seleccioná los equipos en orden de resultado');
  });
  document.getElementById('mem-restart-btn').addEventListener('click', renderMemoria);
}
