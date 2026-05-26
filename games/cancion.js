// ============================================================
//  CANCION.JS — Reconocer canción (versión simplificada)
//  El admin pone la canción en vivo. Aquí solo se eligen
//  qué equipo(s) adivinaron y se les suman los puntos.
// ============================================================

function renderCancion() {
  const gc = document.getElementById('game-content');
  gc.innerHTML = `
    <div class="cancion-wrap" style="max-width:700px;margin:0 auto">

      <div class="g-card g-card-hl" style="text-align:center;margin-bottom:1.5rem;padding:1.5rem 1rem">
        <div style="font-size:3.5rem;margin-bottom:.5rem">🎤</div>
        <h2 style="font-family:var(--font-title);color:var(--gold);letter-spacing:.15em;font-size:1rem;margin-bottom:.5rem">RECONOCER CANCIÓN</h2>
        <p style="color:var(--text-dim);font-size:.9rem">Poné la canción vos mismo. El equipo que adivine recibe <strong style="color:var(--gold)">+2 puntos</strong> directamente.</p>
      </div>

      <div class="g-section">ELEGÍ EL EQUIPO QUE ADIVINÓ</div>

      <div id="can-team-grid" style="display:grid;gap:.85rem;margin-bottom:1.5rem"></div>

      <div id="can-feedback" style="display:none;
        background:rgba(45,198,83,.12);border:1.5px solid var(--green);
        border-radius:14px;padding:1rem 1.5rem;text-align:center;
        font-size:1.1rem;font-weight:700;color:var(--green);margin-bottom:1rem">
      </div>

      <div style="display:flex;gap:1rem;justify-content:center;flex-wrap:wrap">
        <button id="can-nadie-btn" style="
          padding:.85rem 2rem;border-radius:12px;
          border:2px solid var(--red);background:rgba(230,57,70,.1);
          color:var(--red);font-weight:800;font-size:.95rem;
          letter-spacing:.08em;cursor:pointer;transition:all .2s;
          display:flex;align-items:center;gap:.5rem;
        ">❌ NADIE ADIVINÓ</button>
        <button id="can-nueva-btn" style="
          padding:.85rem 2rem;border-radius:12px;
          border:2px solid var(--gold);background:rgba(255,215,0,.08);
          color:var(--gold);font-weight:800;font-size:.95rem;
          letter-spacing:.08em;cursor:pointer;transition:all .2s;
          display:flex;align-items:center;gap:.5rem;
        ">🔄 NUEVA CANCIÓN</button>
      </div>

    </div>`;

  // Render team buttons
  const grid = document.getElementById('can-team-grid');
  const cols = state.teams.length <= 4 ? state.teams.length : Math.ceil(state.teams.length / 2);
  grid.style.gridTemplateColumns = `repeat(${Math.min(cols, 4)}, 1fr)`;

  state.teams.forEach((t, i) => {
    const btn = document.createElement('button');
    btn.className = 'can-team-btn';
    btn.style.cssText = `
      padding:1.5rem 1rem;border-radius:16px;
      border:2px solid var(--border);background:var(--bg-card2);
      font-size:1.05rem;font-weight:800;color:var(--text);
      transition:all .2s;cursor:pointer;
      display:flex;flex-direction:column;align-items:center;gap:.4rem;
    `;
    btn.innerHTML = `
      <span style="font-size:2rem">${t.emoji}</span>
      <span>${t.name}</span>
      <span style="font-family:var(--font-display);font-size:1.4rem;color:var(--gold)">${t.score} pts</span>
    `;

    btn.addEventListener('mouseenter', () => {
      btn.style.borderColor = 'var(--green)';
      btn.style.background = 'rgba(45,198,83,.1)';
      btn.style.transform = 'scale(1.04)';
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.borderColor = 'var(--border)';
      btn.style.background = 'var(--bg-card2)';
      btn.style.transform = 'scale(1)';
    });

    btn.addEventListener('click', () => {
      // +2 pts directo
      addPoints(i, 2);
      renderScoreboard();

      // Update score shown on button
      btn.querySelector('span:last-child').textContent = state.teams[i].score + ' pts';

      // Feedback
      const fb = document.getElementById('can-feedback');
      fb.textContent = `✔ +2 puntos para ${t.emoji} ${t.name}! Total: ${state.teams[i].score} pts`;
      fb.style.display = 'block';

      // Flash button green
      btn.style.borderColor = 'var(--green)';
      btn.style.background = 'rgba(45,198,83,.18)';
      btn.style.color = 'var(--green)';

      showToast(`🎵 +2 pts para ${t.emoji} ${t.name}`);

      setTimeout(() => {
        btn.style.borderColor = 'var(--border)';
        btn.style.background = 'var(--bg-card2)';
        btn.style.color = 'var(--text)';
      }, 1500);
    });

    grid.appendChild(btn);
  });

  const nadieBtn = document.getElementById('can-nadie-btn');
  nadieBtn.addEventListener('mouseenter', () => { nadieBtn.style.background='rgba(230,57,70,.22)'; nadieBtn.style.transform='translateY(-2px)'; });
  nadieBtn.addEventListener('mouseleave', () => { nadieBtn.style.background='rgba(230,57,70,.1)'; nadieBtn.style.transform='none'; });
  const nuevaBtn = document.getElementById('can-nueva-btn');
  nuevaBtn.addEventListener('mouseenter', () => { nuevaBtn.style.background='rgba(255,215,0,.18)'; nuevaBtn.style.transform='translateY(-2px)'; });
  nuevaBtn.addEventListener('mouseleave', () => { nuevaBtn.style.background='rgba(255,215,0,.08)'; nuevaBtn.style.transform='none'; });

  nadieBtn.addEventListener('click', () => {
    const fb = document.getElementById('can-feedback');
    fb.textContent = '❌ Nadie adivinó — sin puntos esta ronda';
    fb.style.background = 'rgba(230,57,70,.1)';
    fb.style.borderColor = 'var(--red)';
    fb.style.color = 'var(--red)';
    fb.style.display = 'block';
    showToast('❌ Sin puntos esta ronda');
  });

  document.getElementById('can-nueva-btn').addEventListener('click', () => {
    renderCancion();
  });
}