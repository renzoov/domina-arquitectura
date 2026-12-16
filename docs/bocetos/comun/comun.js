// Base común de los bocetos de domina-arquitectura (solo modo oscuro).
// Arma el lateral, la portada (mapa de temas + "Nadie la inventó sola") y la lección
// "La regla de dependencias" (Clean, sección 2), con la franja "Quién lo creó" y una animación paso a paso con GSAP.
// Cada boceto define window.BOCETO = { mapa, lema, etiqueta, titular, bajada, logo, despues(ctx) } antes de cargar este archivo.
// mapa: 'escalera' | 'metro' | 'barrios' | 'torres'

(() => {
  const B = Object.assign({ mapa: 'escalera', lema: 'Arquitectura construyendo', etiqueta: 'Curso gratis en español' }, window.BOCETO || {});
  const NS = 'http://www.w3.org/2000/svg';
  const gsap = window.gsap;
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const TEMAS = [
    { n: '01', t: 'Fundamentos y N-capas', c: 'N-capas', v: 'v1', l: 56, ok: true, p: 0.35 },
    { n: '02', t: 'Clean Architecture', c: 'Clean', v: 'v1', l: 61, ok: true, p: 0.1 },
    { n: '03', t: 'Hexagonal', c: 'Hexagonal', v: 'v2', l: 35 },
    { n: '04', t: 'Onion', c: 'Onion', v: 'v3', l: 27 },
    { n: '05', t: 'Vertical Slice', c: 'Vertical Slice', v: 'v4', l: 38 },
    { n: '06', t: 'Domain-Driven Design', c: 'DDD', v: 'v5', l: 71 },
    { n: '07', t: 'Monolito modular', c: 'Monolito modular', v: 'v6', l: 44 },
    { n: '08', t: 'CQRS', c: 'CQRS', v: 'v7', l: 27 },
    { n: '09', t: 'Event Sourcing', c: 'Event Sourcing', v: 'v7', l: 32 },
    { n: '10', t: 'Eventos y sagas', c: 'EDA', v: 'v7', l: 34 },
    { n: '11', t: 'Escalabilidad y alta disponibilidad', c: 'Escalabilidad', v: 'v8', l: 56 },
    { n: '12', t: 'Microservicios', c: 'Microservicios', v: 'v9', l: 59 },
    { n: '13', t: 'Pruebas y evolución', c: 'Pruebas', v: 'cierre', l: 21 },
  ];
  const RAMAL = { n: 'F', t: 'Ramal: frontend', c: 'Frontend', v: 'opcional', l: 31 };

  const HITOS = [
    ['1968', 'Ley de Conway', 'Melvin Conway'],
    ['1972', 'Ocultar información', 'David Parnas'],
    ['1974', 'Acoplamiento y cohesión', 'Stevens, Myers y Constantine'],
    ['1987', 'Sagas', 'García-Molina y Salem'],
    ['2003', 'Domain-Driven Design', 'Eric Evans'],
    ['2005', 'Puertos y adaptadores', 'Alistair Cockburn'],
    ['2008', 'Onion', 'Jeffrey Palermo'],
    ['2010', 'CQRS', 'Greg Young'],
    ['2012', 'Clean Architecture', 'Robert C. Martin'],
    ['2014', 'Microservicios', 'James Lewis y Martin Fowler'],
    ['2018', 'Vertical Slice', 'Jimmy Bogard'],
  ];

  const SECCIONES = ['El problema y el origen', 'Principios de base', 'Las capas', 'Cruzar fronteras', 'Construir el núcleo de Pedidos', 'Adaptadores', 'El frontend en Clean', 'Pruebas', 'Errores y cuándo no'];

  // ---------- Página ----------

  document.body.dataset.vista = 'portada';
  if (B.hero) document.body.dataset.hero = B.hero;
  document.body.innerHTML = `
  <div class="app">
    <aside class="lateral">
      <button class="marca" data-ir="portada" aria-label="Ir a la portada">${B.logo || ''}
        <span><span class="marca-nombre">domina<b>-</b>arquitectura</span><span class="marca-lema">${B.lema}</span></span></button>
      <div class="buscar">Buscar lecciones <kbd>Ctrl K</kbd></div>
      <p class="lat-titulo">Temario · 13 temas + ramal</p>
      <ul class="temas">
        ${[...TEMAS, RAMAL].map((t) => `
          <li><button class="tema-fila ${t.ok ? 'disp' : 'prox'} ${t.n === '02' ? 'activo' : ''}" data-ir="${t.n === '02' ? 'leccion' : 'portada'}">
            <span class="n">${t.n}</span><span>${t.c}</span><span class="e">${t.ok ? t.l + ' lecc.' : t.v}</span>
            ${t.ok ? `<span class="barrita"><i style="width:${t.p * 100}%"></i></span>` : ''}
          </button>
          ${t.n === '02' ? `<ol class="secciones">${SECCIONES.map((s, i) => `<li class="${i === 1 ? 'actual' : ''}">${i + 1}. ${s}</li>`).join('')}</ol>` : ''}</li>`).join('')}
      </ul>
    </aside>
    <main>
      <section class="vista v-portada">
        <div class="franja"><div class="contenedor">
          <div class="hero">
            <span class="etiqueta">${B.etiqueta}</span>
            <h1>${B.titular || 'Un sistema, <em>trece</em> arquitecturas'}</h1>
            <p class="bajada">${B.bajada || 'Construyes una plataforma de pedidos de comida y la rehaces una y otra vez: en capas, Clean, Hexagonal, con DDD, como monolito modular, con eventos y como microservicios. Ves qué duele en cada una y por qué existe la siguiente.'}</p>
            <div class="botones"><button class="boton primario" data-ir="leccion">Empieza por N-capas</button><button class="boton">Ver el mapa completo</button></div>
          </div>
          <div class="mapa" id="mapa"></div>
          <div class="cifras"><div><b>13</b><span>temas + ramal de frontend</span></div><div><b>102</b><span>secciones</span></div><div><b>592</b><span>lecciones</span></div><div><b>1</b><span>sistema que evoluciona</span></div></div>
        </div></div>
        <div class="franja nadie"><div class="contenedor">
          <span class="etiqueta">Quién la creó</span>
          <h2>Nadie la inventó sola</h2>
          <p>La arquitectura de software no tiene un autor: es un relevo de personas que resolvieron un problema cada una. En cada lección verás quién creó lo que estás aprendiendo.</p>
          <ol class="hitos">${HITOS.map(([a, q, w]) => `<li class="hito"><small>${a}</small><b>${q}</b><span>${w}</span></li>`).join('')}</ol>
        </div></div>
      </section>

      <section class="vista v-leccion"><div class="franja"><article class="leccion">
        <div class="migas">Clean Architecture › Principios de base › Lección 7 de 7</div>
        <h1>La regla de dependencias</h1>
        <aside class="creo" aria-label="Quién lo creó">
          <span class="anio">2012</span>
          <div><p class="quien"><span class="verbo">Formulada por</span> <span class="nombre">Robert C. Martin</span></p>
          <p class="nota">La publicó en su blog en <i>The Clean Architecture</i> (2012), juntando ideas de Hexagonal, Onion y DCI. · <a href="#">fuente</a></p></div>
        </aside>

        <div class="bloque"><h2><i>1</i> El problema</h2>
          <p>En la versión en capas de la plataforma, el servicio de pedidos importa el repositorio de PostgreSQL. Si cambias de base de datos, <b>cambia la regla de negocio</b>. Si quieres probar "cancelar un pedido", necesitas una base de datos levantada.</p></div>

        <div class="bloque"><h2><i>2</i> La idea</h2>
          <p>Las dependencias del código fuente <b>solo pueden apuntar hacia adentro</b>, hacia las reglas de negocio. Lo de adentro no sabe nada de lo de afuera: ni del framework, ni de la base de datos, ni de la web.</p>
          <div class="diagrama">
            <svg viewBox="0 0 320 320" role="img" aria-label="Cuatro círculos concéntricos con una flecha hacia adentro">
              <defs><marker id="punta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--acento)"/></marker></defs>
              <circle class="anillo-relleno" cx="160" cy="160" r="150" fill="var(--l4, var(--l1))"/><circle class="anillo" cx="160" cy="160" r="150"/>
              <circle class="anillo-relleno" cx="160" cy="160" r="112" fill="var(--l3, var(--l1))"/><circle class="anillo" cx="160" cy="160" r="112"/>
              <circle class="anillo-relleno" cx="160" cy="160" r="74" fill="var(--l2, var(--l1))"/><circle class="anillo" cx="160" cy="160" r="74"/>
              <circle class="anillo-relleno" cx="160" cy="160" r="38" fill="var(--l1)"/><circle class="anillo" cx="160" cy="160" r="38"/>
              <text class="anillo-txt" x="160" y="164">Pedido</text>
              <text class="anillo-txt" x="160" y="104">Casos de uso</text>
              <text class="anillo-txt" x="160" y="66">Adaptadores</text>
              <text class="anillo-txt" x="160" y="28">Express · Postgres</text>
              <circle class="peticion" id="peticion" cx="54" cy="54" r="8"/>
            </svg>
            <div><ol class="pasos" id="pasos">
              <li class="activo">1. Llega <code>POST /pedidos/42/cancelar</code> a Express.</li>
              <li>2. El controlador traduce la petición y llama al caso de uso.</li>
              <li>3. <code>CancelarPedido</code> pide el pedido a un <b>puerto</b>, no a Postgres.</li>
              <li>4. La entidad <code>Pedido</code> decide si se puede cancelar.</li>
            </ol>
            <div class="controles-anim"><button class="boton" id="atras">‹ Paso</button><button class="boton primario" id="adelante">Paso ›</button><button class="boton" id="reiniciar">Reiniciar</button></div></div>
          </div></div>

        <div class="bloque"><div class="archivo">pedidos/aplicacion/cancelar-pedido.ts</div>
<pre class="codigo"><span class="k">import</span> { <span class="t">RepositorioPedidos</span> } <span class="k">from</span> <span class="s">'./puertos'</span>; <span class="c">// adentro: nada de Postgres</span>

<span class="k">export class</span> <span class="t">CancelarPedido</span> {
  <span class="k">constructor</span>(<span class="k">private</span> pedidos: <span class="t">RepositorioPedidos</span>) {}

  <span class="k">async</span> ejecutar(id: <span class="t">string</span>) {
    <span class="k">const</span> pedido = <span class="k">await</span> <span class="k">this</span>.pedidos.buscar(id);
    pedido.cancelar(); <span class="c">// la regla vive en la entidad</span>
    <span class="k">await</span> <span class="k">this</span>.pedidos.guardar(pedido);
  }
}</pre></div>

        <div class="bloque ojo"><p><b>Ojo:</b> la regla habla de dependencias del <b>código fuente</b> (los <code>import</code>), no del orden en que se ejecutan las cosas. En tiempo de ejecución, el caso de uso sí termina llamando a Postgres.</p></div>
        <div class="bloque profundiza"><span>📐</span><span>Esto es el <b>principio de inversión de dependencias</b> aplicado a todo un sistema. <b>Profundiza en domina-patrones ›</b></span></div>
        <div class="bloque resumen"><h2><i>3</i> Resumen</h2><ul><li>Las dependencias apuntan hacia adentro.</li><li>Adentro se definen los puertos; afuera se implementan.</li><li>La regla se puede comprobar con una prueba (dependency-cruiser).</li></ul></div>
        <div class="bloque comprueba"><p>¿Cuál de estos <code>import</code> rompe la regla?</p>
          <div class="opciones" id="opciones">
            <button data-bien="0">Un controlador importa <code>CancelarPedido</code>.</button>
            <button data-bien="1">La entidad <code>Pedido</code> importa el cliente de Drizzle.</button>
            <button data-bien="0">El adaptador de Postgres importa <code>RepositorioPedidos</code>.</button>
          </div><p class="explica" id="explica" hidden></p></div>
      </article></div></section>
    </main>
  </div>`;

  // Definiciones SVG compartidas (fuera de las vistas ocultas, para que siempre se puedan usar)
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <pattern id="trama" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#1c1c1c"/><line x1="0" y1="0" x2="0" y2="6" stroke="#bdbdbd" stroke-width="1.1"/></pattern>
    <pattern id="losas" width="20" height="14" patternUnits="userSpaceOnUse"><rect width="20" height="14" fill="#212b34"/><rect y="11" width="20" height="3" fill="#84929f"/></pattern>
    <filter id="rugoso"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter></defs></svg>`);
  if (B.clase) document.body.classList.add(B.clase);

  // ---------- Navegación entre vistas ----------
  const ir = (v) => { document.body.dataset.vista = v; scrollTo(0, 0); if (v === 'leccion') paso(0); };
  document.querySelectorAll('[data-ir]').forEach((b) => b.addEventListener('click', () => ir(b.dataset.ir)));
  const vistaUrl = new URLSearchParams(location.search).get('vista');
  if (vistaUrl) document.body.dataset.vista = vistaUrl;

  // ---------- Mapa de temas ----------
  const svg = (w, h) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Mapa de los 13 temas y el ramal de frontend');
    // Recursos que algunos bocetos usan desde su CSS: trama a lápiz, losas de un corte y trazo rugoso
    s.innerHTML = `<defs>
      <pattern id="trama" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#1c1c1c"/><line x1="0" y1="0" x2="0" y2="6" stroke="#bdbdbd" stroke-width="1.1"/></pattern>
      <pattern id="losas" width="20" height="14" patternUnits="userSpaceOnUse"><rect width="20" height="14" fill="#212b34"/><rect y="11" width="20" height="3" fill="#84929f"/></pattern>
      <filter id="rugoso"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter></defs>`;
    return s; };
  const el = (padre, tag, attrs = {}, texto) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (texto != null) e.textContent = texto; padre.appendChild(e); return e; };
  const ctx = { TEMAS, RAMAL, el, NS, gsap, reducido };

  const MAPAS = {
    // Peldaños que suben de izquierda a derecha; el alto crece con el orden.
    escalera() {
      const W = 1100, H = 340, s = svg(W, H), paso = 74, base = 300;
      TEMAS.forEach((t, i) => {
        const x = 30 + i * paso, h = 40 + i * 18, y = base - h;
        const g = el(s, 'g', { class: `peldano clic ${t.ok ? 'disp' : 'prox'}`, 'data-tema': t.n });
        el(g, 'rect', { x, y, width: paso - 8, height: h, class: 'peldano-caja' });
        el(g, 'text', { x: x + 8, y: y + 20, class: 'peldano-n' }, t.n);
        t.c.split(' ').forEach((p, j) => el(g, 'text', { x: x + 4, y: base + 20 + j * 14, class: 'peldano-txt' }, p));
        el(g, 'text', { x: x + 8, y: y + 38, class: 'peldano-v' }, t.v);
        if (B.cotas) { el(g, 'path', { d: `M${x} ${y - 14} h${paso - 8} M${x} ${y - 19} v10 M${x + paso - 8} ${y - 19} v10`, class: 'cota' }); el(g, 'text', { x: x + (paso - 8) / 2, y: y - 19, 'text-anchor': 'middle', class: 'cota-txt' }, `${t.l}`); }
      });
      el(s, 'line', { x1: 20, x2: W - 20, y1: base, y2: base, class: 'suelo' });
      el(s, 'path', { d: `M${30 + 13 * paso} ${base - 40} q 30 -30 60 -10`, class: 'ramal-trazo' });
      el(s, 'text', { x: 30 + 13 * paso + 6, y: base - 60, class: 'peldano-txt' }, 'Frontend ↗');
      return s;
    },
    // Una línea de metro con estaciones; el frontend es una línea que sale de Clean.
    metro() {
      const W = 1100, H = 360, s = svg(W, H);
      const pts = TEMAS.map((t, i) => {
        const fila = i < 7 ? 0 : 1, col = fila === 0 ? i : 12 - i;
        return [90 + col * 150, 110 + fila * 150];
      });
      let d = `M${pts[0][0]} ${pts[0][1]}`;
      pts.forEach(([x, y], i) => { if (i) { const [px, py] = pts[i - 1]; d += py !== y ? ` C${px + 110} ${py} ${x + 110} ${y} ${x} ${y}` : ` L${x} ${y}`; } });
      el(s, 'path', { d, class: 'via' });
      el(s, 'path', { d: `M${pts[1][0]} ${pts[1][1]} L${pts[1][0] + 60} 40 L${pts[1][0] + 300} 40`, class: 'via ramal' });
      el(s, 'circle', { cx: pts[1][0] + 300, cy: 40, r: 9, class: 'estacion ramal' });
      el(s, 'text', { x: pts[1][0] + 316, y: 45, class: 'estacion-txt' }, 'Ramal frontend');
      TEMAS.forEach((t, i) => {
        const [x, y] = pts[i]; const g = el(s, 'g', { class: `parada clic ${t.ok ? 'disp' : 'prox'}` });
        el(g, 'circle', { cx: x, cy: y, r: 11, class: 'estacion' });
        el(g, 'text', { x, y: y + (i < 7 ? 34 : -22), 'text-anchor': 'middle', class: 'estacion-txt' }, t.c);
        el(g, 'text', { x, y: y + (i < 7 ? 50 : -38), 'text-anchor': 'middle', class: 'estacion-v' }, `${t.n} · ${t.v}`);
      });
      return s;
    },
    // Un plano urbano: cada tema es una manzana, agrupadas en barrios.
    barrios() {
      const W = 1100, H = 380, s = svg(W, H);
      const BARRIOS = [['Capas y fronteras', [0, 1, 2, 3, 4]], ['Dominio', [5, 6]], ['Eventos', [7, 8, 9]], ['Escala', [10, 11]], ['Cierre', [12]]];
      let x = 20;
      BARRIOS.forEach(([nombre, ids], bi) => {
        const cols = Math.ceil(ids.length / 2), w = cols * 112 + 14;
        el(s, 'rect', { x, y: 30, width: w, height: 320, class: 'barrio' });
        el(s, 'text', { x: x + 12, y: 52, class: 'barrio-txt' }, nombre);
        ids.forEach((id, k) => {
          const t = TEMAS[id], cx = x + 10 + Math.floor(k / 2) * 112, cy = 70 + (k % 2) * 136;
          const g = el(s, 'g', { class: `manzana clic b${bi} ${t.ok ? 'disp' : 'prox'}` });
          el(g, 'rect', { x: cx, y: cy, width: 102, height: 122, class: 'manzana-caja' });
          el(g, 'text', { x: cx + 10, y: cy + 24, class: 'manzana-n' }, t.n);
          t.c.split(' ').forEach((p, j) => el(g, 'text', { x: cx + 10, y: cy + 54 + j * 17, class: 'manzana-txt' }, p));
          el(g, 'text', { x: cx + 10, y: cy + 110, class: 'manzana-v' }, `${t.v} · ${t.l} lecc.`);
        });
        x += w + 14;
      });
      return s;
    },
    // Torres isométricas: el alto de cada torre es el número de lecciones.
    torres() {
      const W = 1100, H = 400, s = svg(W, H), a = 26;
      [...TEMAS, RAMAL].forEach((t, i) => {
        const cx = 70 + i * 72, base = 330 - (i % 2) * 26, h = t.l * 2.6;
        const g = el(s, 'g', { class: `torre clic ${t.ok ? 'disp' : t === RAMAL ? 'ramal' : 'prox'}` });
        el(g, 'path', { d: `M${cx} ${base} l${-a} ${-a / 2} v${-h} l${a} ${a / 2} z`, class: 'cara-izq' });
        el(g, 'path', { d: `M${cx} ${base} l${a} ${-a / 2} v${-h} l${-a} ${a / 2} z`, class: 'cara-der' });
        el(g, 'path', { d: `M${cx} ${base - h} l${-a} ${-a / 2} l${a} ${-a / 2} l${a} ${a / 2} z`, class: 'techo' });
        el(g, 'text', { x: cx, y: base + 24, 'text-anchor': 'middle', class: 'torre-n' }, t.n);
        el(g, 'text', { x: cx, y: base - h - a - 8, 'text-anchor': 'middle', class: 'torre-txt' }, t.c.split(' ')[0]);
      });
      return s;
    },

    // Estratos de roca: el primer tema abajo; el grosor de cada capa son sus lecciones.
    estratos() {
      const W = 1100, s = svg(W, 370); let y = 360;
      TEMAS.forEach((t, i) => {
        const h = t.l * 0.63, y0 = y - h, ola = (k) => Math.sin(i * 1.7 + k) * 5;
        const g = el(s, 'g', { class: `estrato clic ${t.ok ? 'disp' : 'prox'}` });
        el(g, 'path', { d: `M20 ${y + ola(0)} C 300 ${y + ola(1)}, 700 ${y + ola(2)}, 1080 ${y + ola(3)} L1080 ${y0 + ola(4)} C 700 ${y0 + ola(5)}, 300 ${y0 + ola(6)}, 20 ${y0 + ola(7)} Z`, class: 'estrato-capa' });
        el(g, 'text', { x: 36, y: y - h / 2 + 4, class: 'estrato-txt' }, `${t.n}  ${t.c}`);
        el(g, 'text', { x: 1064, y: y - h / 2 + 4, 'text-anchor': 'end', class: 'estrato-v' }, `${t.v} · ${t.l} lecc.`);
        y = y0;
      });
      return s;
    },
    // Tablero de juego: un camino en serpentina de casillas, de la salida a la meta.
    tablero() {
      const W = 1100, s = svg(W, 330), todos = [...TEMAS, RAMAL];
      const pos = todos.map((t, i) => { const fila = Math.floor(i / 7), k = i % 7, col = fila ? 6 - k : k; return [40 + col * 148, 50 + fila * 150]; });
      let d = ''; pos.forEach(([x, y], i) => { d += (i ? ' L' : 'M') + (x + 60) + ' ' + (y + 45); });
      el(s, 'path', { d, class: 'camino' });
      todos.forEach((t, i) => {
        const [x, y] = pos[i], g = el(s, 'g', { class: `casilla clic ${t.ok ? 'disp' : t === RAMAL ? 'ramal' : 'prox'}` });
        el(g, 'rect', { x, y, width: 120, height: 90, class: 'casilla-caja' });
        el(g, 'text', { x: x + 12, y: y + 26, class: 'casilla-n' }, t.n);
        t.c.split(' ').forEach((p, j) => el(g, 'text', { x: x + 12, y: y + 52 + j * 16, class: 'casilla-txt' }, p));
      });
      el(s, 'text', { x: 40, y: 34, class: 'casilla-meta' }, 'Salida ↓');
      el(s, 'text', { x: 40, y: 318, class: 'casilla-meta' }, '↑ Ramal opcional');
      return s;
    },
    // Árbol evolutivo: de qué idea nace cada arquitectura.
    arbol() {
      const W = 1100, s = svg(W, 360);
      const N = { '01': [80, 190], '03': [240, 80], '04': [390, 80], '02': [540, 80], 'F': [690, 30], '05': [240, 300], '06': [540, 200], '07': [690, 200], '08': [840, 120], '09': [990, 70], '10': [840, 220], '11': [690, 310], '12': [840, 320], '13': [1000, 270] };
      const A = [['01','03'],['03','04'],['04','02'],['02','F'],['01','05'],['02','06'],['01','06'],['06','07'],['07','08'],['08','09'],['07','10'],['07','11'],['11','12'],['10','12'],['12','13'],['09','13']];
      A.forEach(([a, b]) => { const [x1, y1] = N[a], [x2, y2] = N[b], m = (x1 + x2) / 2; el(s, 'path', { d: `M${x1} ${y1} C${m} ${y1} ${m} ${y2} ${x2} ${y2}`, class: 'rama' + (b === 'F' ? ' ramal' : '') }); });
      [...TEMAS, RAMAL].forEach((t) => {
        const [x, y] = N[t.n], w = t.c.length * 7.4 + 26, g = el(s, 'g', { class: `brote clic ${t.ok ? 'disp' : t === RAMAL ? 'ramal' : 'prox'}` });
        el(g, 'rect', { x: x - w / 2, y: y - 15, width: w, height: 30, rx: 15, class: 'brote-caja' });
        el(g, 'text', { x, y: y + 5, 'text-anchor': 'middle', class: 'brote-txt' }, t.c);
      });
      return s;
    },
    // Terminal: el temario como la salida del comando tree.
    terminal() {
      const W = 1100, filas = [...TEMAS, RAMAL], s = svg(W, 70 + filas.length * 22);
      el(s, 'text', { x: 24, y: 34, class: 't-prompt' }, '$ tree domina-arquitectura --lecciones');
      filas.forEach((t, i) => {
        const y = 64 + i * 22, g = el(s, 'g', { class: `t-fila clic ${t.ok ? 'disp' : 'prox'}` }), rama = i === filas.length - 1 ? '└── ' : '├── ';
        const nombre = (t === RAMAL ? 'ramal-frontend/' : `${t.n}-${t.c.toLowerCase().replace(/ /g, '-')}/`);
        el(g, 'text', { x: 24, y, class: 't-arbol' }, rama);
        el(g, 'text', { x: 70, y, class: 't-dir' }, nombre);
        el(g, 'text', { x: 400, y, class: 't-meta' }, `${t.v.padEnd(9)} ${String(t.l).padStart(3)} lecciones`);
        el(g, 'text', { x: 680, y, class: 't-estado' }, t.ok ? '[disponible]' : '[próximamente]');
      });
      el(s, 'rect', { x: 24, y: 64 + filas.length * 22 - 12, width: 10, height: 16, class: 't-cursor' });
      return s;
    },
    // Vitral: piezas de vidrio cuyo ancho son las lecciones, unidas por plomo.
    mosaico() {
      const W = 1100, s = svg(W, 360), filas = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11, 12]];
      filas.forEach((ids, f) => {
        const total = ids.reduce((a, i) => a + TEMAS[i].l, 0); let x = 20;
        ids.forEach((i) => {
          const t = TEMAS[i], w = (t.l / total) * 1060, y = 20 + f * 110, g = el(s, 'g', { class: `vidrio clic v${i % 5} ${t.ok ? 'disp' : 'prox'}` });
          el(g, 'path', { d: `M${x + 6} ${y} L${x + w - 2} ${y + 4} L${x + w - 6} ${y + 100} L${x + 2} ${y + 96} Z`, class: 'vidrio-pieza' });
          el(g, 'text', { x: x + w / 2, y: y + 46, 'text-anchor': 'middle', class: 'vidrio-n' }, t.n);
          el(g, 'text', { x: x + w / 2, y: y + 70, 'text-anchor': 'middle', class: 'vidrio-txt' }, t.c);
          x += w;
        });
      });
      return s;
    },
    // Partitura: cada tema es una nota que sube por el pentagrama.
    partitura() {
      const W = 1100, s = svg(W, 300);
      for (let k = 0; k < 5; k++) el(s, 'line', { x1: 20, x2: 1080, y1: 70 + k * 24, y2: 70 + k * 24, class: 'linea-pauta' });
      el(s, 'text', { x: 26, y: 156, class: 'clave' }, '𝄞');
      TEMAS.forEach((t, i) => {
        const x = 130 + i * 72, y = 190 - i * 9, g = el(s, 'g', { class: `nota clic ${t.ok ? 'disp' : 'prox'}` });
        el(g, 'ellipse', { cx: x, cy: y, rx: 12, ry: 8.5, transform: `rotate(-20 ${x} ${y})`, class: 'nota-cabeza' });
        el(g, 'line', { x1: x + 11, x2: x + 11, y1: y - 2, y2: y - 62, class: 'nota-plica' });
        el(g, 'text', { x, y: 262, 'text-anchor': 'middle', class: 'nota-n' }, t.n);
        el(g, 'text', { x, y: 282, 'text-anchor': 'middle', class: 'nota-txt' }, t.c.split(' ')[0]);
      });
      el(s, 'line', { x1: 1080, x2: 1080, y1: 70, y2: 166, class: 'linea-pauta doble' });
      return s;
    },
    // Cartel suizo: una retícula estricta con números enormes.
    cartel() {
      const W = 1100, s = svg(W, 360), todos = [...TEMAS, RAMAL];
      todos.forEach((t, i) => {
        const x = 20 + (i % 7) * 151, y = 20 + Math.floor(i / 7) * 170, g = el(s, 'g', { class: `celda clic ${t.ok ? 'disp' : 'prox'}` });
        el(g, 'rect', { x, y, width: 147, height: 166, class: 'celda-caja' });
        el(g, 'text', { x: x + 10, y: y + 70, class: 'celda-n' }, t.n);
        t.c.split(' ').forEach((p, j) => el(g, 'text', { x: x + 12, y: y + 120 + j * 17, class: 'celda-txt' }, p));
        el(g, 'text', { x: x + 12, y: y + 154, class: 'celda-v' }, t.v);
      });
      return s;
    },

    // Lista: una fila por tema, con su barra de lecciones (documentación o diario).
    lista() {
      const W = 1100, filas = [...TEMAS, RAMAL], s = svg(W, 30 + filas.length * 25);
      filas.forEach((t, i) => {
        const y = 28 + i * 25, g = el(s, 'g', { class: `fila clic ${t.ok ? 'disp' : t === RAMAL ? 'ramal' : 'prox'}` });
        el(g, 'rect', { x: 24, y: y - 13, width: 15, height: 15, rx: 3, class: 'fila-caja' });
        if (t.ok) el(g, 'path', { d: `M27 ${y - 6} l4 4 l7 -9`, class: 'fila-tic' });
        el(g, 'text', { x: 54, y, class: 'fila-n' }, t.n);
        el(g, 'text', { x: 90, y, class: 'fila-txt' }, t.t);
        el(g, 'text', { x: 420, y, class: 'fila-v' }, t.v);
        el(g, 'rect', { x: 500, y: y - 10, width: 440, height: 8, rx: 4, class: 'fila-fondo' });
        el(g, 'rect', { x: 500, y: y - 10, width: t.l * 6, height: 8, rx: 4, class: 'fila-barra' });
        el(g, 'text', { x: 1076, y, 'text-anchor': 'end', class: 'fila-v' }, `${t.l} lecciones`);
      });
      return s;
    },
    // Notas adhesivas pegadas en una pared, un poco torcidas.
    notas() {
      const W = 1100, s = svg(W, 340), todos = [...TEMAS, RAMAL], giro = [-3, 2, -1.5, 3, -2.5, 1, -1, 2.5, -3, 1.5, -2, 3, -1, 2];
      todos.forEach((t, i) => {
        const x = 30 + (i % 7) * 152, y = 26 + Math.floor(i / 7) * 158, g = el(s, 'g', { class: `nota-adh clic n${i % 4} ${t.ok ? 'disp' : t === RAMAL ? 'ramal' : 'prox'}`, transform: `rotate(${giro[i]} ${x + 62} ${y + 62})` });
        el(g, 'rect', { x, y, width: 124, height: 124, class: 'nota-papel' });
        el(g, 'rect', { x: x + 40, y: y - 8, width: 44, height: 16, class: 'nota-cinta' });
        el(g, 'text', { x: x + 12, y: y + 34, class: 'nota-num' }, t.n);
        t.c.split(' ').forEach((p, j) => el(g, 'text', { x: x + 12, y: y + 66 + j * 20, class: 'nota-palabra' }, p));
        el(g, 'text', { x: x + 12, y: y + 114, class: 'nota-v' }, `${t.v} · ${t.l}`);
      });
      return s;
    },
    // Diagrama C4 de contenedores: cada tema es una caja y las flechas dicen cómo evoluciona.
    c4() {
      const W = 1100, s = svg(W, 400), todos = [...TEMAS, RAMAL];
      const pos = todos.map((t, i) => { const f = Math.floor(i / 5), k = i % 5, col = f % 2 ? 4 - k : k; return [30 + col * 214, 24 + f * 128]; });
      s.insertAdjacentHTML('afterbegin', '<defs><marker id="flecha-c4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="c4-punta"/></marker></defs>');
      pos.slice(1).forEach(([x, y], i) => {
        const [px, py] = pos[i]; const misma = py === y;
        const d = misma ? (x > px ? `M${px + 172} ${py + 42} L${x - 4} ${y + 42}` : `M${px - 4} ${py + 42} L${x + 176} ${y + 42}`) : `M${px + 86} ${py + 86} L${x + 86} ${y - 4}`;
        el(s, 'path', { d, class: 'c4-flecha' + (todos[i + 1] === RAMAL ? ' ramal' : ''), 'marker-end': 'url(#flecha-c4)' });
      });
      todos.forEach((t, i) => {
        const [x, y] = pos[i], g = el(s, 'g', { class: `c4 clic ${t.ok ? 'disp' : t === RAMAL ? 'ramal' : 'prox'}` });
        el(g, 'rect', { x, y, width: 172, height: 86, rx: 8, class: 'c4-caja' });
        el(g, 'text', { x: x + 86, y: y + 30, 'text-anchor': 'middle', class: 'c4-titulo' }, t.c);
        el(g, 'text', { x: x + 86, y: y + 50, 'text-anchor': 'middle', class: 'c4-tipo' }, `[Versión ${t.v}]`);
        el(g, 'text', { x: x + 86, y: y + 70, 'text-anchor': 'middle', class: 'c4-desc' }, `${t.l} lecciones`);
      });
      return s;
    },
    // Diagrama de flujo: qué dolor te lleva a la siguiente arquitectura.
    flujo() {
      const W = 1100, s = svg(W, 380);
      const nodos = [
        ['o', 'Inicio', 50, 90], ['01', 'N-capas', 170, 90], ['d', '¿Lógica atada|a la BD?', 300, 90],
        ['03', 'Hexagonal', 440, 40], ['02', 'Clean', 440, 90], ['04', 'Onion', 440, 140],
        ['d', '¿Cada cambio|cruza capas?', 580, 90], ['05', 'Vertical Slice', 715, 90], ['d', '¿Dominio|complejo?', 850, 90], ['06', 'DDD', 990, 90],
        ['07', 'Monolito modular', 990, 270], ['d', '¿Leer ≠|escribir?', 850, 270], ['08', 'CQRS', 715, 220], ['09', 'Event Sourcing', 715, 270], ['10', 'EDA', 715, 320],
        ['d', '¿Picos de|tráfico?', 580, 270], ['11', 'Escalabilidad', 450, 270], ['d', '¿Equipos|independientes?', 320, 270], ['12', 'Microservicios', 190, 270], ['13', 'Pruebas', 60, 270],
      ];
      const A = [[0,1],[1,2],[2,3],[2,4],[2,5],[3,6],[4,6],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[11,13],[11,14],[12,15],[13,15],[14,15],[15,16],[16,17],[17,18],[18,19]];
      A.forEach(([a, b]) => { const [, , x1, y1] = nodos[a], [, , x2, y2] = nodos[b]; el(s, 'path', { d: x1 === x2 ? `M${x1} ${y1} L${x2} ${y2}` : `M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`, class: 'f-linea' }); });
      nodos.forEach(([n, txt, x, y]) => {
        if (n === 'd') { const g = el(s, 'g', { class: 'f-decision' }); el(g, 'path', { d: `M${x} ${y - 30} L${x + 46} ${y} L${x} ${y + 30} L${x - 46} ${y} Z`, class: 'f-rombo' }); txt.split('|').forEach((p, j) => el(g, 'text', { x, y: y + 46 + j * 13, 'text-anchor': 'middle', class: 'f-pregunta' }, p)); return; }
        if (n === 'o') { el(s, 'ellipse', { cx: x, cy: y, rx: 36, ry: 18, class: 'f-inicio' }); el(s, 'text', { x, y: y + 4, 'text-anchor': 'middle', class: 'f-txt' }, txt); return; }
        const t = TEMAS.find((q) => q.n === n), w = txt.length * 7 + 22, g = el(s, 'g', { class: `f-nodo clic ${t.ok ? 'disp' : 'prox'}` });
        el(g, 'rect', { x: x - w / 2, y: y - 15, width: w, height: 30, rx: 6, class: 'f-caja' });
        el(g, 'text', { x, y: y + 4, 'text-anchor': 'middle', class: 'f-txt' }, txt);
      });
      return s;
    },
  };
  const mapa = document.getElementById('mapa');
  const s = MAPAS[B.mapa]();
  mapa.appendChild(s);
  mapa.insertAdjacentHTML('beforeend', `<div class="mapa-pie"><span><b>●</b> disponible: N-capas y Clean (v1)</span><span>○ próximamente: un tema por versión del sistema</span><span>Pasa el ratón por un tema para ver sus lecciones</span></div>`);
  mapa.querySelectorAll('.clic').forEach((g, i) => g.addEventListener('click', () => { if (g.classList.contains('disp')) ir('leccion'); }));

  // ---------- Animación paso a paso ----------
  const POS = [[54, 54], [81, 81], [108, 108], [160, 160]];
  let actual = 0;
  function paso(n) {
    actual = Math.max(0, Math.min(POS.length - 1, n));
    document.querySelectorAll('#pasos li').forEach((li, i) => li.classList.toggle('activo', i === actual));
    const p = document.getElementById('peticion');
    if (gsap && !reducido) gsap.to(p, { attr: { cx: POS[actual][0], cy: POS[actual][1] }, duration: 0.6, ease: 'power2.inOut' });
    else { p.setAttribute('cx', POS[actual][0]); p.setAttribute('cy', POS[actual][1]); }
  }
  document.getElementById('adelante').onclick = () => paso(actual + 1);
  document.getElementById('atras').onclick = () => paso(actual - 1);
  document.getElementById('reiniciar').onclick = () => paso(0);

  // ---------- Ejercicio ----------
  document.querySelectorAll('#opciones button').forEach((b) => b.addEventListener('click', () => {
    const bien = b.dataset.bien === '1';
    b.classList.add(bien ? 'bien' : 'mal');
    const ex = document.getElementById('explica'); ex.hidden = false;
    ex.textContent = bien ? 'Correcto: la entidad está en el centro y Drizzle es un detalle de afuera. Lo de adentro no puede importar lo de afuera.' : 'Esa dependencia apunta hacia adentro, así que está permitida. Busca la que va de adentro hacia afuera.';
  }));

  // Entrada animada de la portada
  if (gsap && !reducido && !vistaUrl) gsap.from('#mapa .clic', { opacity: 0, y: 14, duration: 0.5, stagger: 0.05, ease: 'power2.out', delay: 0.15 });

  if (B.despues) B.despues(ctx);
})();
