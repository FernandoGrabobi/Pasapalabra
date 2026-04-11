// ============================================================
//  PELICULA_IMGS.JS — Adivinar película con imágenes progresivas
// ============================================================

const IMGS_PT = { 1: 3, 2: 2, 3: 1 };

let imgsState = { revealed: 0, answer: '', urls: [] };

function renderPeliculaImgs() {
  imgsState = { revealed: 0, answer: '', urls: [] };
  const gc = document.getElementById('game-content');
  gc.innerHTML = `
    <div class="imgs-wrap">
      <div class="imgs-setup" id="pi-setup">
        <h3 style="font-family:var(--font-title);color:var(--gold);letter-spacing:.1em">🖼️ ADIVINAR PELÍCULA</h3>
        <p style="color:var(--text-dim)">Ingresá URLs de imágenes y el título. Las pistas se revelan de a una.</p>
        <label>TÍTULO DE LA PELÍCULA (solo admin)</label>
        <input id="pi-answer" placeholder="Título..."/>
        <label>URL IMAGEN 1 (la más difícil)</label>
        <input id="pi-img1" placeholder="https://..."/>
        <label>URL IMAGEN 2</label>
        <input id="pi-img2" placeholder="https://..."/>
        <label>URL IMAGEN 3 (la más fácil)</label>
        <input id="pi-img3" placeholder="https://..."/>
        <div style="background:var(--bg-card2);border-radius:12px;padding:1rem;border:1px solid var(--border)">
          <p style="color:var(--text-dim);font-size:.85rem;margin-bottom:.5rem">💡 Puntaje según imágenes usadas:</p>
          <p style="font-size:.85rem">🥇 Con 1 imagen: <strong style="color:var(--gold)">3 pts</strong> &nbsp; 🥈 Con 2: <strong style="color:var(--gold)">2 pts</strong> &nbsp; 🥉 Con 3: <strong style="color:var(--gold)">1 pt</strong></p>
        </div>
        <button class="btn-primary" id="pi-start-btn" style="max-width:300px">▶ COMENZAR JUEGO</button>
      </div>
      <div id="pi-game" style="display:none">
        <div class="imgs-game">
          <div class="imgs-points-rule" id="pi-pts-indicator"></div>
          <div class="imgs-images" id="pi-images"></div>
          <div id="pi-reveal" style="display:none;font-size:1.4rem;font-weight:700;color:var(--gold);text-align:center"></div>
          <div style="display:flex;gap:1rem;flex-wrap:wrap;justify-content:center">
            <button class="btn-primary" id="pi-next-img-btn" style="max-width:220px">🖼️ SIGUIENTE PISTA</button>
            <button class="btn-secondary" id="pi-reveal-btn">👁 REVELAR</button>
          </div>
          <div style="display:flex;gap:1rem;flex-wrap:wrap;justify-content:center;margin-top:0.5rem">
            <button class="btn-danger" id="pi-award1" style="display:inline-block;width:auto;padding:.6rem 1.2rem">🥇 +3 pts (1 img)</button>
            <button class="btn-danger" id="pi-award2" style="display:inline-block;width:auto;padding:.6rem 1.2rem">🥈 +2 pts (2 img)</button>
            <button class="btn-danger" id="pi-award3" style="display:inline-block;width:auto;padding:.6rem 1.2rem">🥉 +1 pt (3 img)</button>
          </div>
          <button class="btn-secondary" id="pi-restart-btn">↺ NUEVA PELÍCULA</button>
        </div>
      </div>
    </div>`;

  document.getElementById('pi-start-btn').addEventListener('click', piStart);
  document.getElementById('pi-restart-btn').addEventListener('click', renderPeliculaImgs);
}

function piStart() {
  imgsState.answer = document.getElementById('pi-answer').value;
  imgsState.urls = [
    document.getElementById('pi-img1').value,
    document.getElementById('pi-img2').value,
    document.getElementById('pi-img3').value,
  ].filter(u => u.trim());
  imgsState.revealed = 0;

  if (imgsState.urls.length === 0) {
    showToast('⚠ Ingresá al menos una URL de imagen');
    return;
  }

  document.getElementById('pi-setup').style.display = 'none';
  document.getElementById('pi-game').style.display = 'block';

  piRenderImages();

  document.getElementById('pi-next-img-btn').addEventListener('click', () => {
    if (imgsState.revealed < imgsState.urls.length) {
      imgsState.revealed++;
      piRenderImages();
    } else {
      showToast('Ya se mostraron todas las imágenes');
    }
  });

  document.getElementById('pi-reveal-btn').addEventListener('click', () => {
    const r = document.getElementById('pi-reveal');
    r.textContent = imgsState.answer || '(Sin respuesta)';
    r.style.display = 'block';
  });

  // Award buttons
  [1,2,3].forEach(n => {
    document.getElementById(`pi-award${n}`).addEventListener('click', () => {
      openPointsModal(
        `PELÍCULA — PUNTOS (${IMGS_PT[n]} pts a ganador)`,
        `Seleccioná los equipos en orden — el primero recibe ${IMGS_PT[n]} pts extra + puntos de posición`
      );
    });
  });
}

function piRenderImages() {
  const container = document.getElementById('pi-images');
  const total = imgsState.urls.length;
  container.innerHTML = imgsState.urls.map((url, i) => {
    if (i < imgsState.revealed) {
      return `<div class="img-pista">
        <img src="${url}" alt="Pista ${i+1}" onerror="this.parentElement.innerHTML='❌ Error cargando imagen'"/>
      </div>`;
    } else {
      return `<div class="img-pista"><div class="img-pista-num">${i+1}</div></div>`;
    }
  }).join('');

  const pts = IMGS_PT[Math.max(imgsState.revealed, 1)] || 1;
  const ind = document.getElementById('pi-pts-indicator');
  if (ind) ind.textContent = `Pistas mostradas: ${imgsState.revealed}/${total} — Si adivinan ahora: ${pts} pts al ganador`;
}
