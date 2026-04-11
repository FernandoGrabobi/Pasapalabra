// ============================================================
//  PRECIO.JS — Precio Justo
// ============================================================

const PRECIO_PRODUCTS = [
  { icon:'📱', name:'iPhone 15 Pro', desc:'128GB, Titanio Negro', price:1199 },
  { icon:'☕', name:'Café Starbucks Grande', desc:'Latte caliente, tamaño grande', price:6.5 },
  { icon:'🍕', name:'Pizza familiar', desc:'4 quesos, delivery incluido', price:22 },
  { icon:'👟', name:'Nike Air Max 270', desc:'Zapatillas originales', price:150 },
  { icon:'🎮', name:'PlayStation 5', desc:'Edición estándar con disco', price:499 },
  { icon:'🚗', name:'Toyota Corolla 2024', desc:'Versión base, nafta', price:26000 },
  { icon:'🏠', name:'Alquiler 1 ambiente', desc:'Capital Federal, 40m²', price:500 },
  { icon:'✈️', name:'Vuelo BUE-Miami', desc:'Ida y vuelta, clase eco', price:850 },
  { icon:'🍫', name:'Caja de chocolates Toblerone', desc:'100g, chocolate con miel y almendras', price:4.5 },
  { icon:'💈', name:'Corte de pelo', desc:'Barbería premium, con barba', price:35 },
];

let precioState = { product: null, revealed: false, guesses: {} };

function renderPrecio() {
  precioState = { product: null, revealed: false, guesses: {} };

  const gc = document.getElementById('game-content');
  gc.innerHTML = `
    <div class="precio-wrap">
      <div class="precio-setup" id="pr-setup">
        <h3 style="font-family:var(--font-title);color:var(--gold);letter-spacing:.1em">🔢 PRECIO JUSTO</h3>
        <p style="color:var(--text-dim)">Cada equipo adivina el precio. Gana el más cercano sin pasarse.</p>
        <label>PRODUCTO (elegí uno o cargá el tuyo)</label>
        <div style="display:flex;flex-wrap:wrap;gap:.5rem;margin-bottom:.75rem">
          ${PRECIO_PRODUCTS.map((p,i) =>
            `<button class="pp-team-btn" data-pi="${i}" title="${p.name}">${p.icon}</button>`
          ).join('')}
        </div>
        <label>NOMBRE DEL PRODUCTO</label>
        <input id="pr-name" placeholder="Nombre..."/>
        <label>DESCRIPCIÓN</label>
        <input id="pr-desc" placeholder="Descripción opcional..."/>
        <label>EMOJI / ICONO</label>
        <input id="pr-icon" placeholder="📦" maxlength="2" style="font-size:1.5rem;max-width:80px"/>
        <label>PRECIO REAL ($)</label>
        <input id="pr-price" type="number" min="0" step="0.01" placeholder="0.00"/>
        <button class="btn-primary" id="pr-start-btn" style="max-width:300px">▶ MOSTRAR PRODUCTO</button>
      </div>

      <div id="pr-game" style="display:none">
        <div class="precio-product">
          <div class="precio-product-img" id="pr-icon-display"></div>
          <div class="precio-product-name" id="pr-name-display"></div>
          <div class="precio-product-desc" id="pr-desc-display"></div>
          <div id="pr-reveal-price" style="display:none">
            Precio real: <span class="precio-real" id="pr-real-price"></span>
          </div>
        </div>

        <h4 style="font-family:var(--font-title);letter-spacing:.1em;color:var(--gold);margin-bottom:.75rem">APUESTAS DE LOS EQUIPOS</h4>
        <div class="precio-guesses" id="pr-guesses"></div>

        <div style="display:flex;gap:1rem;flex-wrap:wrap">
          <button class="btn-secondary" id="pr-check-btn">🔍 CALCULAR GANADOR</button>
          <button class="btn-danger" id="pr-reveal-btn" style="display:inline-block;width:auto;padding:.65rem 1.4rem">👁 REVELAR PRECIO</button>
          <button class="btn-danger" id="pr-award-btn" style="display:inline-block;width:auto;padding:.65rem 1.4rem">🏆 ASIGNAR PUNTOS</button>
          <button class="btn-secondary" id="pr-restart-btn">↺ NUEVO PRODUCTO</button>
        </div>
      </div>
    </div>`;

  // Example products
  document.querySelectorAll('[data-pi]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = PRECIO_PRODUCTS[parseInt(btn.dataset.pi)];
      document.getElementById('pr-name').value = p.name;
      document.getElementById('pr-desc').value = p.desc;
      document.getElementById('pr-icon').value = p.icon;
      document.getElementById('pr-price').value = p.price;
    });
  });

  document.getElementById('pr-start-btn').addEventListener('click', prStart);
  document.getElementById('pr-restart-btn').addEventListener('click', renderPrecio);
}

function prStart() {
  precioState.product = {
    name: document.getElementById('pr-name').value || 'Producto misterioso',
    desc: document.getElementById('pr-desc').value,
    icon: document.getElementById('pr-icon').value || '📦',
    price: parseFloat(document.getElementById('pr-price').value) || 0,
  };
  precioState.guesses = {};
  precioState.revealed = false;

  document.getElementById('pr-setup').style.display = 'none';
  document.getElementById('pr-game').style.display = 'block';

  document.getElementById('pr-icon-display').textContent = precioState.product.icon;
  document.getElementById('pr-name-display').textContent = precioState.product.name;
  document.getElementById('pr-desc-display').textContent = precioState.product.desc;

  // Guess inputs per team
  const guesses = document.getElementById('pr-guesses');
  guesses.innerHTML = state.teams.map((t, i) => `
    <div class="precio-guess-row">
      <span>${t.emoji} ${t.name}</span>
      <input id="pr-g-${i}" type="number" min="0" step="0.01" placeholder="$0"/>
      <div class="precio-result" id="pr-r-${i}"></div>
    </div>`).join('');

  document.getElementById('pr-check-btn').addEventListener('click', prCheck);
  document.getElementById('pr-reveal-btn').addEventListener('click', () => {
    document.getElementById('pr-reveal-price').style.display = 'block';
    document.getElementById('pr-real-price').textContent = `$${precioState.product.price.toFixed(2)}`;
  });
  document.getElementById('pr-award-btn').addEventListener('click', () => {
    openPointsModal('PRECIO JUSTO - ASIGNAR PUNTOS', 'Seleccioná los equipos: el más cercano sin pasarse gana');
  });
}

function prCheck() {
  const real = precioState.product.price;
  const results = state.teams.map((t, i) => {
    const val = parseFloat(document.getElementById(`pr-g-${i}`).value) || 0;
    const diff = real - val;
    const el = document.getElementById(`pr-r-${i}`);
    if (val > real) {
      el.className = 'precio-result precio-over';
      el.textContent = `Pasado +$${(val-real).toFixed(2)}`;
      return { idx: i, val, valid: false };
    } else {
      el.className = 'precio-result precio-under';
      el.textContent = `$${val} (${diff===0?'¡EXACTO!':'-$'+diff.toFixed(2)})`;
      return { idx: i, val, diff, valid: true };
    }
  });

  // Find winner (valid, closest to real)
  const valid = results.filter(r => r.valid).sort((a,b) => a.diff - b.diff);
  if (valid.length > 0) {
    const winner = valid[0];
    const el = document.getElementById(`pr-r-${winner.idx}`);
    el.className = 'precio-result precio-win';
    el.textContent += ' 🏆';
    showToast(`🏆 Gana ${state.teams[winner.idx].emoji} ${state.teams[winner.idx].name}`);
  } else {
    showToast('Todos se pasaron del precio');
  }
}
