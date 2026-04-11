// ============================================================
//  PELICULA_EMOJI.JS — Película o Serie con emojis/imagen
// ============================================================

const EMOJI_EXAMPLES = [
  { emojis:'🧙‍♂️💍🌋', title:'El Señor de los Anillos' },
  { emojis:'🦁👑🌍', title:'El Rey León' },
  { emojis:'🕷️🏙️🕸️', title:'Spider-Man' },
  { emojis:'🚂⚡👓', title:'Harry Potter' },
  { emojis:'🧊❄️👸', title:'Frozen' },
  { emojis:'🤿🐠🐟', title:'Buscando a Nemo' },
  { emojis:'🤖🌎💥', title:'Terminator' },
  { emojis:'🦈🏖️😱', title:'Tiburón (Jaws)' },
];

function renderPeliculaEmoji() {
  const gc = document.getElementById('game-content');
  gc.innerHTML = `
    <div class="emoji-wrap">
      <div class="emoji-setup" id="pe-setup">
        <h3 style="font-family:var(--font-title);color:var(--gold);letter-spacing:.1em">🎬 PELÍCULA / SERIE</h3>
        <p style="color:var(--text-dim)">Ingresá los emojis o descripción visual. Los equipos deben adivinar el título.</p>
        <label style="color:var(--text-dim);font-size:.9rem">EMOJIS / DESCRIPCIÓN</label>
        <input id="pe-emojis" placeholder="Ej: 🧙‍♂️💍🌋" style="font-size:1.5rem"/>
        <label style="color:var(--text-dim);font-size:.9rem">RESPUESTA (solo el admin)</label>
        <input id="pe-answer" placeholder="Título de la película o serie..."/>
        <div style="margin-top:0.5rem">
          <p style="color:var(--text-dim);font-size:.85rem;margin-bottom:.5rem">O cargá un ejemplo:</p>
          <div style="display:flex;flex-wrap:wrap;gap:.5rem">
            ${EMOJI_EXAMPLES.map((e,i) =>
              `<button class="pp-team-btn" data-ei="${i}" style="font-size:1.2rem">${e.emojis}</button>`
            ).join('')}
          </div>
        </div>
        <button class="btn-primary" id="pe-show-btn" style="max-width:300px">▶ MOSTRAR EN PANTALLA</button>
      </div>
      <div id="pe-play" style="display:none">
        <div class="emoji-display">
          <div class="emoji-big" id="pe-display-emojis"></div>
          <div class="emoji-clue">¿Qué película o serie es?</div>
        </div>
        <div id="pe-reveal" style="display:none;text-align:center;font-size:1.5rem;font-weight:700;margin-bottom:1rem;color:var(--gold)"></div>
        <div style="display:flex;gap:1rem;justify-content:center;flex-wrap:wrap">
          <button class="btn-secondary" id="pe-reveal-btn">👁 REVELAR RESPUESTA</button>
          <button class="btn-danger" id="pe-award-btn" style="display:inline-block;width:auto;padding:.75rem 1.5rem">🏆 ASIGNAR PUNTOS</button>
          <button class="btn-secondary" id="pe-restart-btn">↺ NUEVA</button>
        </div>
      </div>
    </div>`;

  document.querySelectorAll('[data-ei]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ex = EMOJI_EXAMPLES[parseInt(btn.dataset.ei)];
      document.getElementById('pe-emojis').value = ex.emojis;
      document.getElementById('pe-answer').value = ex.title;
    });
  });

  document.getElementById('pe-show-btn').addEventListener('click', () => {
    const emojis = document.getElementById('pe-emojis').value || '❓';
    document.getElementById('pe-display-emojis').textContent = emojis;
    document.getElementById('pe-setup').style.display = 'none';
    document.getElementById('pe-play').style.display = 'block';
    document.getElementById('pe-reveal').style.display = 'none';
  });

  document.getElementById('pe-reveal-btn').addEventListener('click', () => {
    const ans = document.getElementById('pe-answer').value;
    const rev = document.getElementById('pe-reveal');
    rev.textContent = ans || '(Sin respuesta)';
    rev.style.display = 'block';
  });
  document.getElementById('pe-award-btn').addEventListener('click', () => {
    openPointsModal('PELÍCULA/SERIE - ASIGNAR PUNTOS', 'Seleccioná los equipos en orden de resultado');
  });
  document.getElementById('pe-restart-btn').addEventListener('click', renderPeliculaEmoji);
}
