/* YaQuedó · Panel del dueño */
(async function () {
  'use strict';
  const { U } = window.YQDatos;
  const CFG = window.YQ || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $('#app');
  const ACTIVAS = ['pendiente', 'confirmada', 'completada'];

  const IC = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/></svg>',
    money: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l5-5 4 4 8-9"/><path d="M15 7h5v5"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    l: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    r: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
  };
  const ESTADO = { pendiente: 'Por confirmar', confirmada: 'Confirmada', completada: 'Jugada', rechazada: 'Rechazada', cancelada: 'Cancelada' };
  const pill = e => `<span class="pill st-${e}"><i></i>${ESTADO[e]}</span>`;

  /* ---------- dinero ---------- */
  const recibido = r => (ACTIVAS.includes(r.estado) && r.estado !== 'pendiente' ? r.abono : 0) + (r.saldo_pagado && ACTIVAS.includes(r.estado) ? r.total - r.abono : 0);
  const porCobrar = r => (['confirmada', 'completada'].includes(r.estado) && !r.saldo_pagado) ? r.total - r.abono : 0;

  /* ---------- arranque ---------- */
  let store, neg, canchas = [], reservas = [], noVistas = 0;
  const S = { tab: (location.hash.slice(1) || 'inicio'), dia: U.hoy(), filtro: 'pendiente', q: '', periodo: 'mes' };

  app.innerHTML = '<div class="loading"><span class="spin"></span></div>';
  try { store = await window.YQDatos.iniciar(); }
  catch (e) { app.innerHTML = `<div class="loading"><p>${U.esc(e.message)}</p></div>`; return; }

  const ses = await store.sesion();
  if (!ses) return login();
  arrancar();

  function login(modo) {
    const recuperando = /type=recovery/.test(location.hash);
    app.innerHTML = `<div class="login"><form class="card" id="lf">
      <h1>${recuperando ? 'Nueva contraseña' : 'Tu panel de reservas'}</h1>
      <p class="mut">${recuperando ? 'Escribe tu nueva contraseña.' : 'Entra con el correo que te registró YaQuedó.'}</p>
      ${recuperando ? '' : '<label class="field"><span>Correo</span><input class="in" name="email" type="email" autocomplete="email" required></label>'}
      <label class="field"><span>Contraseña</span><input class="in" name="clave" type="password" autocomplete="${recuperando ? 'new-password' : 'current-password'}" required minlength="6"></label>
      <div class="err" id="lerr" hidden style="background:var(--badl);color:#b4232a;border-radius:14px;padding:12px 14px;font-size:14px"></div>
      <button class="btn y full" type="submit">${recuperando ? 'Guardar contraseña' : 'Entrar'}</button>
      ${recuperando ? '' : '<a href="#" id="olvido">Olvidé mi contraseña</a>'}
    </form></div>`;
    const err = m => { const e = $('#lerr'); e.textContent = m; e.hidden = !m; };
    $('#lf').onsubmit = async e => {
      e.preventDefault(); err('');
      const f = e.target, b = f.querySelector('button'); b.disabled = true;
      try {
        if (recuperando) { await store.cambiarClave(f.clave.value); history.replaceState(null, '', location.pathname); }
        else await store.entrar(f.email.value.trim(), f.clave.value);
        arrancar();
      } catch (x) { err(x.message); b.disabled = false; }
    };
    const o = $('#olvido');
    if (o) o.onclick = async e => {
      e.preventDefault(); const email = $('#lf').email.value.trim();
      if (!email) return err('Escribe tu correo arriba y vuelve a tocar "Olvidé mi contraseña".');
      try { await store.recuperar(email); err(''); toast('Te enviamos un correo para cambiar la contraseña.'); } catch (x) { err(x.message); }
    };
  }

  async function cargar() {
    reservas = await store.reservas(U.sumarDias(U.hoy(), -400), U.sumarDias(U.hoy(), 90));
  }

  async function arrancar() {
    app.innerHTML = '<div class="loading"><span class="spin"></span></div>';
    try {
      ({ negocio: neg } = await store.negocio());
      canchas = await store.todasLasCanchas();
      await cargar();
    } catch (e) {
      app.innerHTML = `<div class="loading"><div style="text-align:center"><h2>No pudimos cargar tu panel</h2><p class="mut" style="margin:8px 0 16px">${U.esc(e.message)}</p><button class="btn m" onclick="location.reload()">Reintentar</button></div></div>`;
      return;
    }
    const ini = neg.nombre.split(/\s+/).filter(w => w.length > 2 || /^\d/.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase();
    document.title = 'Panel · ' + neg.nombre;
    app.innerHTML = `
    ${store.modo === 'demo' ? `<div class="demo-b">🧪 <b>Modo demo:</b> los datos son de ejemplo y viven solo en este navegador. Abre la <a href="../" target="_blank">página de reservas</a> en otra pestaña, reserva, y mira cómo te llega aquí. <button id="reset">Reiniciar demo</button></div>` : ''}
    <div class="shell">
      <nav class="nav" aria-label="Secciones">
        <div class="brand"><span class="lg">${U.esc(ini)}</span><div>${U.esc(neg.nombre)}<small>Panel del dueño</small></div></div>
        <button class="tab" data-t="inicio">${IC.home}<span>Inicio</span><span class="bdg" id="bdg" hidden></span></button>
        <button class="tab" data-t="agenda">${IC.cal}<span>Agenda</span></button>
        <button class="tab" data-t="reservas">${IC.list}<span>Reservas</span></button>
        <button class="tab" data-t="ingresos">${IC.money}<span>Ingresos</span></button>
        <button class="tab" data-t="ajustes">${IC.gear}<span>Ajustes</span></button>
        <div class="foot"><a href="../" target="_blank" rel="noopener">Ver mi página de reservas ↗</a>${store.modo !== 'demo' ? '<button id="salir">Cerrar sesión</button>' : ''}<span>Hecho por YaQuedó</span></div>
      </nav>
      <div class="main">
        <header class="bar"><h1 id="titulo"></h1>
          <button class="iconbtn" id="nueva" title="Nueva reserva manual" aria-label="Nueva reserva manual">${IC.plus}</button>
          <button class="iconbtn bell" id="bell" aria-label="Avisos">${IC.bell}</button></header>
        <div id="view"></div>
      </div>
    </div><div class="toasts" id="toasts"></div>`;
    $$('.tab').forEach(t => t.onclick = () => ir(t.dataset.t));
    $('#bell').onclick = () => { noVistas = 0; marcarBell(); S.filtro = 'pendiente'; ir('reservas'); pedirPermiso(); };
    $('#nueva').onclick = () => hojaManual();
    if ($('#salir')) $('#salir').onclick = async () => { await store.salir(); location.reload(); };
    if ($('#reset')) $('#reset').onclick = () => { store.reiniciar(); location.reload(); };
    addEventListener('hashchange', () => { const t = location.hash.slice(1); if (t && t !== S.tab && TITULOS[t]) ir(t, true); });
    document.addEventListener('click', ripple);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { noVistas = 0; marcarBell(); } });

    store.alNuevaReserva(async (nuevas) => {
      await cargar();
      const web = nuevas.filter(r => r.origen === 'web');
      web.forEach(avisar);
      render(web.map(r => r.id));
    });
    // respaldo por si se cae la conexión en vivo
    setInterval(async () => {
      if (document.hidden) return;
      const antes = new Set(reservas.map(r => r.id));
      try { await cargar(); } catch (e) { return; }
      const nuevas = reservas.filter(r => !antes.has(r.id) && r.origen === 'web');
      if (nuevas.length) { nuevas.forEach(avisar); render(nuevas.map(r => r.id)); }
    }, 60000);
    registrarSW();
    ir(TITULOS[S.tab] ? S.tab : 'inicio', true);
  }

  const TITULOS = { inicio: 'Hola 👋', agenda: 'Agenda', reservas: 'Reservas', ingresos: 'Ingresos', ajustes: 'Ajustes' };
  function ir(t, sinHash) {
    S.tab = t; if (!sinHash) history.replaceState(null, '', '#' + t);
    $$('.tab').forEach(x => x.classList.toggle('on', x.dataset.t === t));
    render(); scrollTo({ top: 0 });
  }
  function render(resaltar = []) {
    $('#titulo').textContent = TITULOS[S.tab];
    const v = $('#view');
    const html = ({ inicio: vInicio, agenda: vAgenda, reservas: vReservas, ingresos: vIngresos, ajustes: vAjustes })[S.tab]();
    v.className = 'view'; void v.offsetWidth; v.innerHTML = html;
    resaltar.forEach(id => $$(`[data-r="${id}"]`, v).forEach(el => el.classList.add('nueva')));
    enganchar(v);
    const n = reservas.filter(r => r.estado === 'pendiente').length;
    const b = $('#bdg'); b.hidden = !n; b.textContent = n;
  }

  /* ---------- avisos ---------- */
  function marcarBell() {
    const b = $('#bell'); let d = b.querySelector('.dot');
    if (noVistas && !d) { d = document.createElement('span'); d.className = 'dot'; b.appendChild(d); }
    if (d) { if (noVistas) d.textContent = noVistas; else d.remove(); }
    document.title = (noVistas ? `(${noVistas}) ` : '') + 'Panel · ' + neg.nombre;
  }
  function sonar() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [[880, 0], [1318.5, .16]].forEach(([f, t]) => {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + t + .02);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + .5);
        o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + .55);
      });
    } catch (e) { }
  }
  let swReg = null;
  async function registrarSW() {
    if ('serviceWorker' in navigator) { try { swReg = await navigator.serviceWorker.register('sw.js'); } catch (e) { } }
  }
  async function pedirPermiso() {
    if (!('Notification' in window)) return toast('Este navegador no muestra avisos. Deja el panel abierto y te sonará.');
    if (Notification.permission === 'default') {
      const p = await Notification.requestPermission();
      toast(p === 'granted' ? '¡Listo! Te avisaremos cada reserva.' : 'Sin permiso: igual te sonará mientras el panel esté abierto.');
      if (S.tab === 'inicio') render();
    }
  }
  function avisar(r) {
    noVistas++; marcarBell(); sonar();
    const b = $('#bell'); b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring');
    const c = canchas.find(x => x.id === r.cancha_id) || {};
    const txt = `${r.cliente_nombre} · ${c.nombre || ''} · ${U.nombreDia(r.fecha)} ${+r.fecha.slice(8)} · ${U.rango(r.hora_inicio, r.duracion)}`;
    toast('⚽ Nueva reserva: ' + txt, false, () => detalle(r.id));
    if ('Notification' in window && Notification.permission === 'granted') {
      const op = { body: txt + '\nAbono: ' + U.pesos(r.abono) + ' por ' + r.metodo_pago, tag: 'reserva-' + r.id, icon: 'icon-192.png', badge: 'icon-192.png', data: { url: location.href.split('#')[0] + '#reservas' } };
      try { swReg ? swReg.showNotification('Nueva reserva 🎉', op) : new Notification('Nueva reserva 🎉', op); } catch (e) { }
    }
    if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
  }
  function toast(msg, bad, onclick) {
    const t = document.createElement('div'); t.className = 'toast' + (bad ? ' bad' : ''); t.textContent = msg;
    if (onclick) { t.style.cursor = 'pointer'; t.onclick = () => { onclick(); t.remove(); }; }
    $('#toasts').appendChild(t); setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, onclick ? 7000 : 3800);
  }
  function ripple(e) {
    const b = e.target.closest('.btn'); if (!b) return;
    const r = b.getBoundingClientRect(), s = document.createElement('span'), d = Math.max(r.width, r.height);
    s.className = 'rip'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(s); setTimeout(() => s.remove(), 650);
  }

  /* ---------- helpers de vista ---------- */
  const cn = id => (canchas.find(c => c.id === id) || { nombre: '—', tipo: '' });
  const ordenar = (a, b) => a.fecha.localeCompare(b.fecha) || a.hora_inicio - b.hora_inicio;
  function filaRes(r, conFecha) {
    return `<button class="res" data-r="${r.id}" data-abrir="${r.id}">
      <span class="hr"><b>${U.hora(r.hora_inicio).replace(' ', '')}</b><small>${conFecha ? U.nombreDia(r.fecha) + ' ' + +r.fecha.slice(8) : r.duracion + ' h'}</small></span>
      <span class="who"><b>${U.esc(r.cliente_nombre)}</b><small>${U.esc(cn(r.cancha_id).nombre)} · ${U.rango(r.hora_inicio, r.duracion)}${r.origen === 'manual' ? ' · manual' : ''}</small></span>
      <span class="rt"><b>${U.pesos(r.total)}</b>${pill(r.estado)}</span></button>`;
  }
  function tarjetaPend(r) {
    const c = cn(r.cancha_id);
    return `<div class="pend" data-r="${r.id}">
      <div class="top2">
        <button class="thumb" data-comp="${r.id}" aria-label="Ver comprobante"><img alt="" data-src-comp="${r.id}"></button>
        <div class="inf"><b>${U.esc(r.cliente_nombre)}</b>
          <span>${U.esc(c.nombre)} · <span style="text-transform:capitalize">${U.nombreDia(r.fecha, true)}</span> ${+r.fecha.slice(8)} · ${U.rango(r.hora_inicio, r.duracion)}</span>
          <span class="mut">Abono <b style="font-size:15px;color:var(--d)">${U.pesos(r.abono)}</b> por ${U.esc(r.metodo_pago || '—')} · Total ${U.pesos(r.total)}</span>
          <span class="mut" style="font-size:12px">Código ${U.esc(r.codigo)} · ${U.esc(r.cliente_telefono)}</span></div>
      </div>
      <div class="acciones"><button class="btn ok sm" data-acc="confirmar" data-id="${r.id}">✓ Llegó el abono</button>
        <button class="btn bad sm" data-acc="rechazar" data-id="${r.id}">No llegó</button>
        <button class="btn o sm" data-abrir="${r.id}">Ver</button></div></div>`;
  }

  async function enganchar(v) {
    $$('[data-abrir]', v).forEach(b => b.onclick = e => { e.stopPropagation(); detalle(b.dataset.abrir); });
    $$('[data-acc]', v).forEach(b => b.onclick = e => { e.stopPropagation(); accion(b.dataset.acc, b.dataset.id); });
    $$('[data-comp]', v).forEach(b => b.onclick = e => { e.stopPropagation(); verComprobante(b.dataset.comp); });
    for (const img of $$('[data-src-comp]', v)) {
      const r = reservas.find(x => x.id === img.dataset.srcComp);
      if (r && r.comprobante) store.urlComprobante(r.comprobante).then(u => { if (u && !/\.pdf/i.test(r.comprobante)) img.src = u; }).catch(() => { });
    }
    const extra = { agenda: engAgenda, reservas: engReservas, ingresos: engIngresos, ajustes: engAjustes, inicio: engInicio }[S.tab];
    if (extra) extra(v);
  }

  /* ================= INICIO ================= */
  function vInicio() {
    const hoy = U.hoy(), mesIni = hoy.slice(0, 8) + '01';
    const pend = reservas.filter(r => r.estado === 'pendiente').sort(ordenar);
    const deHoy = reservas.filter(r => r.fecha === hoy && ACTIVAS.includes(r.estado)).sort(ordenar);
    const mes = reservas.filter(r => r.fecha >= mesIni && r.fecha <= hoy);
    const recMes = mes.reduce((s, r) => s + recibido(r), 0);
    const cobrarHoy = deHoy.reduce((s, r) => s + porCobrar(r), 0);
    const sinPermiso = 'Notification' in window && Notification.permission === 'default';
    const link = new URL('../', location.href).href;
    return `
      ${sinPermiso ? `<div class="aviso"><p><b>Activa los avisos</b> para que te suene el celular o el computador cada vez que alguien reserve.</p><button class="btn y sm" id="permiso">${IC.bell}Activar avisos</button></div>` : ''}
      <div class="kpis">
        <div class="kpi hot"><small>Por confirmar</small><b>${pend.length}</b><span>${pend.length ? 'Revisa los abonos 👇' : 'Todo al día'}</span></div>
        <div class="kpi"><small>Reservas hoy</small><b>${deHoy.length}</b><span>${deHoy.reduce((s, r) => s + r.duracion, 0)} horas de cancha</span></div>
        <div class="kpi"><small>Por cobrar hoy en cancha</small><b>${U.pesos(cobrarHoy)}</b><span>Saldo de las reservas de hoy</span></div>
        <div class="kpi dk"><small>Te ha entrado este mes</small><b>${U.pesos(recMes)}</b><span>Abonos + saldos cobrados</span></div>
      </div>
      <section><div class="sec-h"><h2>Abonos por confirmar</h2></div>
        <div class="lista">${pend.length ? pend.map(tarjetaPend).join('') : '<div class="vacio">No hay abonos pendientes. 🙌</div>'}</div></section>
      <section><div class="sec-h"><h2>Hoy, ${U.fechaLarga(hoy)}</h2><button class="btn o sm" data-ir="agenda">Ver agenda</button></div>
        <div class="lista">${deHoy.length ? deHoy.map(r => filaRes(r)).join('') : '<div class="vacio">Hoy no hay reservas todavía.</div>'}</div></section>
      <section class="linkbox"><div style="flex:1;min-width:200px"><b>Tu página de reservas</b><br><code>${U.esc(link)}</code></div>
        <button class="btn y sm" id="copiar">Copiar link</button>
        <a class="btn wa sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Reserva tu cancha en ' + neg.nombre + ' aquí: ' + link)}">${IC.wa}Compartir</a></section>`;
  }
  function engInicio(v) {
    const p = $('#permiso', v); if (p) p.onclick = pedirPermiso;
    $$('[data-ir]', v).forEach(b => b.onclick = () => ir(b.dataset.ir));
    const c = $('#copiar', v); if (c) c.onclick = async () => { try { await navigator.clipboard.writeText(new URL('../', location.href).href); toast('Link copiado. Pégalo en tu Instagram.'); } catch (e) { } };
  }

  /* ================= AGENDA ================= */
  function vAgenda() {
    const f = S.dia, hoy = U.hoy(), ahora = U.horaAhora();
    const act = canchas.filter(c => c.activa);
    const rs = reservas.filter(r => r.fecha === f && ACTIVAS.includes(r.estado));
    const h0 = neg.hora_apertura, h1 = neg.hora_cierre;
    let cells = `<div class="hd"></div>` + act.map(c => `<div class="hd">${U.esc(c.nombre)}<br><small class="mut" style="font-weight:500">${U.esc(c.tipo)}</small></div>`).join('');
    for (let h = h0; h < h1; h++) {
      cells += `<div class="hl" style="grid-row:${h - h0 + 2};grid-column:1">${U.hora(h)}</div>`;
      act.forEach((c, i) => {
        const pasada = f < hoy || (f === hoy && h < ahora);
        cells += `<div class="cell ${pasada ? 'past' : ''}" style="grid-row:${h - h0 + 2};grid-column:${i + 2}" data-nueva="${c.id}|${h}" ${pasada ? '' : 'title="Agregar reserva"'}></div>`;
      });
    }
    rs.forEach(r => {
      const i = act.findIndex(c => c.id === r.cancha_id); if (i < 0) return;
      cells += `<button class="blk ${r.estado}" data-r="${r.id}" data-abrir="${r.id}" style="grid-row:${r.hora_inicio - h0 + 2} / span ${r.duracion};grid-column:${i + 2}">
        <b>${U.esc(r.cliente_nombre)}</b><span>${r.estado === 'pendiente' && r.duracion === 1 ? '' : U.rango(r.hora_inicio, r.duracion)}</span>${r.duracion > 1 || r.estado === 'pendiente' ? `<span>${r.estado === 'pendiente' ? '⏳ Por confirmar' : U.pesos(r.total)}</span>` : ''}</button>`;
    });
    const ocup = rs.reduce((s, r) => s + r.duracion, 0), cap = act.length * (h1 - h0);
    const linea = f === hoy && ahora >= h0 && ahora < h1 ? `<div class="ahora" id="ahora" data-h="${ahora - h0}"></div>` : '';
    return `<div class="agnav">
        <b>${U.fechaLarga(f)}</b>
        <button class="iconbtn" id="ag-prev" aria-label="Día anterior">${IC.l}</button>
        <button class="btn o sm" id="ag-hoy">Hoy</button>
        <button class="iconbtn" id="ag-next" aria-label="Día siguiente">${IC.r}</button>
        <input class="in" type="date" id="ag-f" value="${f}" aria-label="Elegir fecha"></div>
      <div class="kpis"><div class="kpi"><small>Reservas</small><b>${rs.length}</b></div><div class="kpi"><small>Ocupación</small><b>${cap ? Math.round(ocup * 100 / cap) : 0} %</b><span>${ocup} de ${cap} horas</span></div>
        <div class="kpi"><small>Valor del día</small><b>${U.pesos(rs.reduce((s, r) => s + r.total, 0))}</b></div></div>
      <div class="grid-wrap"><div class="agenda" style="grid-template-columns:64px repeat(${act.length},minmax(130px,1fr));grid-template-rows:auto repeat(${h1 - h0},52px)">${cells}${linea}</div></div>
      <p class="mut" style="font-size:13px">Toca un espacio libre para agregar una reserva que te hicieron por teléfono o en persona.</p>`;
  }
  function engAgenda(v) {
    const mover = d => { S.dia = U.sumarDias(S.dia, d); render(); };
    $('#ag-prev', v).onclick = () => mover(-1); $('#ag-next', v).onclick = () => mover(1);
    $('#ag-hoy', v).onclick = () => { S.dia = U.hoy(); render(); };
    $('#ag-f', v).onchange = e => { if (e.target.value) { S.dia = e.target.value; render(); } };
    $$('[data-nueva]', v).forEach(c => c.onclick = () => { if (c.classList.contains('past')) return; const [id, h] = c.dataset.nueva.split('|'); hojaManual({ cancha_id: id, fecha: S.dia, hora: +h }); });
    const a = $('#ahora', v);
    if (a) { const hd = $('.hd', v).offsetHeight; const min = new Date().getMinutes(); a.style.top = (hd + (+a.dataset.h + min / 60) * 52) + 'px'; }
  }

  /* ================= RESERVAS ================= */
  function vReservas() {
    const hoy = U.hoy(), q = S.q.toLowerCase();
    let rs = reservas.slice();
    const F = {
      pendiente: r => r.estado === 'pendiente',
      proximas: r => r.fecha >= hoy && ['confirmada', 'pendiente'].includes(r.estado),
      pasadas: r => r.fecha < hoy && ACTIVAS.includes(r.estado),
      canceladas: r => ['rechazada', 'cancelada'].includes(r.estado),
      todas: () => true,
    };
    rs = rs.filter(F[S.filtro]);
    if (q) rs = rs.filter(r => (r.cliente_nombre + ' ' + r.cliente_telefono + ' ' + r.codigo).toLowerCase().includes(q));
    rs.sort(ordenar); if (S.filtro === 'pasadas' || S.filtro === 'todas' || S.filtro === 'canceladas') rs.reverse();
    rs = rs.slice(0, 150);
    let html = '', ult = '';
    if (S.filtro === 'pendiente') html = rs.map(tarjetaPend).join('');
    else rs.forEach(r => { if (r.fecha !== ult) { ult = r.fecha; html += `<div class="dia-h">${U.fechaLarga(r.fecha)}</div>`; } html += filaRes(r); });
    const chip = (k, t) => `<button class="chip ${S.filtro === k ? 'on' : ''}" data-f="${k}">${t}</button>`;
    return `<div class="filtros">${chip('pendiente', 'Por confirmar')}${chip('proximas', 'Próximas')}${chip('pasadas', 'Pasadas')}${chip('canceladas', 'Canceladas')}${chip('todas', 'Todas')}
      <input class="in" id="q" type="search" placeholder="Buscar nombre, celular o código" value="${U.esc(S.q)}"></div>
      <div class="lista">${html || '<div class="vacio">No hay reservas aquí.</div>'}</div>`;
  }
  function engReservas(v) {
    $$('[data-f]', v).forEach(b => b.onclick = () => { S.filtro = b.dataset.f; render(); });
    const q = $('#q', v); let t;
    q.oninput = () => { clearTimeout(t); t = setTimeout(() => { S.q = q.value; render(); const n = $('#q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
  }

  /* ================= INGRESOS ================= */
  function rangoPeriodo() {
    const hoy = U.hoy();
    if (S.periodo === 'hoy') return [hoy, hoy, 'hoy'];
    if (S.periodo === '7') return [U.sumarDias(hoy, -6), hoy, 'los últimos 7 días'];
    if (S.periodo === 'mes') return [hoy.slice(0, 8) + '01', hoy, 'este mes'];
    if (S.periodo === 'pasado') {
      const fin = U.sumarDias(hoy.slice(0, 8) + '01', -1);
      return [fin.slice(0, 8) + '01', fin, 'el mes pasado'];
    }
    return [U.sumarDias(hoy, -29), hoy, 'los últimos 30 días'];
  }
  function vIngresos() {
    const [a, b, txt] = rangoPeriodo();
    const rs = reservas.filter(r => r.fecha >= a && r.fecha <= b);
    const val = rs.filter(r => ACTIVAS.includes(r.estado));
    const abonos = val.reduce((s, r) => s + (r.estado !== 'pendiente' ? r.abono : 0), 0);
    const saldos = val.reduce((s, r) => s + (r.saldo_pagado ? r.total - r.abono : 0), 0);
    const cobrar = val.reduce((s, r) => s + porCobrar(r), 0);
    const pendAb = val.filter(r => r.estado === 'pendiente').reduce((s, r) => s + r.abono, 0);
    const dias = Math.round((Date.parse(b) - Date.parse(a)) / 864e5) + 1;
    const horas = val.reduce((s, r) => s + r.duracion, 0);
    const cap = canchas.filter(c => c.activa).length * (neg.hora_cierre - neg.hora_apertura) * dias;
    // serie diaria (para "hoy" mostramos los últimos 7 días)
    const ca = S.periodo === 'hoy' ? U.sumarDias(b, -6) : a;
    const serie = []; for (let f = ca; f <= b; f = U.sumarDias(f, 1)) serie.push({ f, v: reservas.filter(r => r.fecha === f).reduce((s, r) => s + recibido(r), 0) });
    const porCancha = canchas.map(c => ({ n: c.nombre, v: val.filter(r => r.cancha_id === c.id).reduce((s, r) => s + recibido(r), 0) })).sort((x, y) => y.v - x.v);
    const metodos = {}; val.filter(r => r.estado !== 'pendiente' && r.abono > 0).forEach(r => { metodos[r.metodo_pago || 'Otro'] = (metodos[r.metodo_pago || 'Otro'] || 0) + r.abono; });
    const porMetodo = Object.entries(metodos).map(([n, v]) => ({ n, v })).sort((x, y) => y.v - x.v);
    const seg = (k, t) => `<button class="${S.periodo === k ? 'on' : ''}" data-p="${k}">${t}</button>`;
    const hbars = arr => { const mx = Math.max(1, ...arr.map(x => x.v)); return arr.length ? arr.map((x, i) => `<div class="hb"><div class="l"><span>${U.esc(x.n)}</span><b>${U.pesos(x.v)}</b></div><div class="t"><i style="width:${x.v * 100 / mx}%;animation-delay:${i * 60}ms"></i></div></div>`).join('') : '<p class="mut">Sin datos en este periodo.</p>'; };
    return `<div class="seg">${seg('hoy', 'Hoy')}${seg('7', '7 días')}${seg('mes', 'Este mes')}${seg('pasado', 'Mes pasado')}${seg('30', '30 días')}</div>
      <div class="kpis">
        <div class="kpi dk"><small>Total que te entró</small><b>${U.pesos(abonos + saldos)}</b><span>${txt}</span></div>
        <div class="kpi"><small>Abonos (transferencias)</small><b>${U.pesos(abonos)}</b><span>${pendAb ? U.pesos(pendAb) + ' por verificar' : 'Todos verificados'}</span></div>
        <div class="kpi"><small>Cobrado en la cancha</small><b>${U.pesos(saldos)}</b><span>Saldos marcados como pagados</span></div>
        <div class="kpi hot"><small>Por cobrar</small><b>${U.pesos(cobrar)}</b><span>Saldos de reservas confirmadas</span></div>
      </div>
      <div class="kpis"><div class="kpi"><small>Reservas</small><b>${val.length}</b><span>${rs.length - val.length} canceladas o rechazadas</span></div>
        <div class="kpi"><small>Horas vendidas</small><b>${horas}</b><span>Ocupación ${cap ? Math.round(horas * 100 / cap) : 0} %</span></div>
        <div class="kpi"><small>Promedio por reserva</small><b>${U.pesos(val.length ? val.reduce((s, r) => s + r.total, 0) / val.length : 0)}</b></div></div>
      <div class="chart" id="chart"><h3>Lo que te entró por día</h3><p class="sub">Abonos confirmados + saldos cobrados, según el día de juego</p>${grafica(serie)}<div class="tip" id="tip"></div>
        <details class="tabla"><summary>Ver como tabla</summary><table class="tb"><thead><tr><th>Día</th><th class="n">Ingreso</th></tr></thead><tbody>${serie.slice().reverse().map(x => `<tr><td style="text-transform:capitalize">${U.nombreDia(x.f)} ${U.fechaCorta(x.f)}</td><td class="n">${U.pesos(x.v)}</td></tr>`).join('')}</tbody></table></details></div>
      <div class="two"><div class="chart"><h3>Por cancha</h3><p class="sub">Lo que entró por cada cancha</p><div class="hbars">${hbars(porCancha)}</div></div>
        <div class="chart"><h3>Abonos por medio de pago</h3><p class="sub">Para cuadrar con tu Nequi, Daviplata o banco</p><div class="hbars">${hbars(porMetodo)}</div></div></div>`;
  }
  function grafica(serie) {
    const W = 720, H = 220, pl = 54, pb = 26, pt = 10, n = serie.length;
    const mx = Math.max(1, ...serie.map(x => x.v));
    const paso = Math.pow(10, Math.floor(Math.log10(mx))); const top = Math.ceil(mx / paso) * paso;
    const bw = (W - pl) / n, w = Math.max(3, Math.min(28, bw * .6));
    let g = '';
    for (let i = 0; i <= 4; i++) { const y = pt + (H - pt - pb) * (1 - i / 4); g += `<line class="gl" x1="${pl}" x2="${W}" y1="${y}" y2="${y}"/><text class="ax" x="${pl - 8}" y="${y + 4}" text-anchor="end">${i === 0 ? '0' : top * i / 4 >= 1e6 ? (top * i / 4 / 1e6).toFixed(1).replace('.0', '') + ' M' : Math.round(top * i / 4 / 1000) + ' mil'}</text>`; }
    const salto = Math.ceil(n / 10);
    serie.forEach((x, i) => {
      const hh = (H - pt - pb) * x.v / top, cx = pl + bw * i + bw / 2, y = H - pb - hh;
      const r = Math.min(4, w / 2, hh);
      const d = hh > 0 ? `M${cx - w / 2},${H - pb}V${y + r}Q${cx - w / 2},${y} ${cx - w / 2 + r},${y}H${cx + w / 2 - r}Q${cx + w / 2},${y} ${cx + w / 2},${y + r}V${H - pb}Z` : '';
      g += `<rect class="hit" x="${pl + bw * i}" y="${pt}" width="${bw}" height="${H - pt}" data-i="${i}"/>${d ? `<path class="bx" d="${d}" style="pointer-events:none"/>` : ''}`;
      if (i % salto === 0 || i === n - 1) g += `<text class="ax" x="${cx}" y="${H - 6}" text-anchor="middle">${+x.f.slice(8)}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Ingresos por día">${g}</svg>`;
  }
  function engIngresos(v) {
    $$('[data-p]', v).forEach(b => b.onclick = () => { S.periodo = b.dataset.p; render(); });
    const ch = $('#chart', v), tip = $('#tip', v), svg = $('svg', ch);
    const [a, b] = rangoPeriodo(); const ca = S.periodo === 'hoy' ? U.sumarDias(b, -6) : a;
    $$('.hit', ch).forEach(h => {
      h.onmouseenter = h.onclick = () => {
        const f = U.sumarDias(ca, +h.dataset.i), val = reservas.filter(r => r.fecha === f).reduce((s, r) => s + recibido(r), 0);
        const rb = h.getBoundingClientRect(), cb = ch.getBoundingClientRect();
        tip.innerHTML = `<span style="text-transform:capitalize">${U.nombreDia(f)} ${U.fechaCorta(f)}</span> · <b>${U.pesos(val)}</b>`;
        tip.style.left = (rb.left - cb.left + rb.width / 2) + 'px'; tip.style.top = (svg.getBoundingClientRect().top - cb.top + 30) + 'px'; tip.style.opacity = 1;
        $$('.bx', ch).forEach(x => x.classList.remove('hv')); const bx = h.nextElementSibling; if (bx && bx.classList.contains('bx')) bx.classList.add('hv');
      };
      h.onmouseleave = () => { tip.style.opacity = 0; $$('.bx', ch).forEach(x => x.classList.remove('hv')); };
    });
  }

  /* ================= AJUSTES ================= */
  function vAjustes() {
    const m = neg.metodos_pago || [];
    const horas = (sel, desde = 0, hasta = 24) => { let o = ''; for (let h = desde; h <= hasta; h++) o += `<option value="${h}" ${h === sel ? 'selected' : ''}>${U.hora(h)}</option>`; return o; };
    return `<form class="form" id="fneg">
      <div class="sec-h"><h2>Tu negocio</h2></div>
      <div class="cn">
        <label class="field"><span>Nombre</span><input class="in" name="nombre" value="${U.esc(neg.nombre)}" required></label>
        <label class="field"><span>Descripción corta</span><textarea class="in" name="descripcion">${U.esc(neg.descripcion)}</textarea></label>
        <div class="row2"><label class="field"><span>Dirección</span><input class="in" name="direccion" value="${U.esc(neg.direccion)}"></label>
          <label class="field"><span>WhatsApp (recibe avisos)</span><input class="in" name="whatsapp" inputmode="tel" value="${U.esc(neg.whatsapp)}"></label></div>
        <div class="row2"><label class="field"><span>Abre</span><select class="in" name="hora_apertura">${horas(neg.hora_apertura, 0, 23)}</select></label>
          <label class="field"><span>Cierra</span><select class="in" name="hora_cierre">${horas(neg.hora_cierre, 1, 24)}</select></label></div>
        <div class="row2"><label class="field"><span>Precio noche desde</span><select class="in" name="hora_noche">${horas(neg.hora_noche, 0, 24)}</select></label>
          <label class="sw" style="align-self:end;min-height:50px"><input type="checkbox" name="finde_noche" ${neg.finde_noche ? 'checked' : ''}>Sábado y domingo con precio noche</label></div>
        <div class="row2"><label class="field"><span>Tipo de abono</span><select class="in" name="abono_tipo"><option value="porcentaje" ${neg.abono_tipo === 'porcentaje' ? 'selected' : ''}>Porcentaje del total</option><option value="fijo" ${neg.abono_tipo === 'fijo' ? 'selected' : ''}>Valor fijo</option></select></label>
          <label class="field"><span>${neg.abono_tipo === 'porcentaje' ? 'Porcentaje (%)' : 'Valor ($)'}</span><input class="in" name="abono_valor" type="number" min="0" step="1" value="${neg.abono_valor}"></label></div>
        <label class="field"><span>Condiciones (las ve el cliente al reservar)</span><textarea class="in" name="politica">${U.esc(neg.politica)}</textarea></label>
      </div>
      <div class="sec-h"><h2>Dónde te pagan el abono</h2><button type="button" class="btn o sm" id="addmet">${IC.plus}Agregar</button></div>
      <div class="cn" id="mets">${m.map((x, i) => filaMetodo(x, i)).join('')}</div>
      <button class="btn y" type="submit">Guardar cambios</button>
    </form>
    <section><div class="sec-h"><h2>Canchas y precios por hora</h2><button class="btn o sm" id="addc">${IC.plus}Nueva cancha</button></div>
      <div class="lista" id="lcanchas">${canchas.map(filaCancha).join('')}</div></section>`;
  }
  const filaMetodo = (x, i) => `<div class="met" data-i="${i}"><input class="in" placeholder="Bre-B, Nequi…" data-k="nombre" value="${U.esc(x.nombre)}"><input class="in" placeholder="Llave o número" data-k="dato" value="${U.esc(x.dato)}"><input class="in" placeholder="A nombre de" data-k="titular" value="${U.esc(x.titular || '')}"><button type="button" class="iconbtn" data-del aria-label="Quitar">${IC.x}</button></div>`;
  const filaCancha = c => `<form class="cn" data-c="${c.id}">
      <div class="row3"><label class="field"><span>Nombre</span><input class="in" name="nombre" value="${U.esc(c.nombre)}" required></label>
        <label class="field"><span>Tipo</span><input class="in" name="tipo" value="${U.esc(c.tipo)}" list="tipos"></label></div>
      <label class="field"><span>Detalle</span><input class="in" name="descripcion" value="${U.esc(c.descripcion)}" placeholder="Techada, grama nueva…"></label>
      <div class="row4"><label class="field"><span>Precio día</span><input class="in" name="precio_hora" type="number" min="0" step="1000" value="${c.precio_hora}"></label>
        <label class="field"><span>Precio noche</span><input class="in" name="precio_noche" type="number" min="0" step="1000" value="${c.precio_noche}"></label>
        <label class="sw" style="min-height:50px"><input type="checkbox" name="activa" ${c.activa ? 'checked' : ''}>Visible</label></div>
      <button class="btn m sm" type="submit" style="justify-self:start">Guardar cancha</button></form>`;
  function engAjustes(v) {
    if (!$('#tipos')) document.body.insertAdjacentHTML('beforeend', '<datalist id="tipos"><option>Fútbol 5</option><option>Fútbol 6</option><option>Fútbol 7</option><option>Fútbol 8</option><option>Fútbol 11</option><option>Microfútbol</option><option>Pádel</option><option>Tenis</option><option>Vóley playa</option><option>Básquet</option></datalist>');
    const mets = $('#mets', v);
    $('#addmet', v).onclick = () => { mets.insertAdjacentHTML('beforeend', filaMetodo({ nombre: '', dato: '', titular: '' }, Date.now())); };
    mets.onclick = e => { const d = e.target.closest('[data-del]'); if (d) d.closest('.met').remove(); };
    $('[name=abono_tipo]', v).onchange = e => { e.target.closest('.row2').querySelector('.field:last-child span').textContent = e.target.value === 'porcentaje' ? 'Porcentaje (%)' : 'Valor ($)'; };
    $('#fneg', v).onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector('[type=submit]');
      const cambios = {
        nombre: f.nombre.value.trim(), descripcion: f.descripcion.value.trim(), direccion: f.direccion.value.trim(),
        whatsapp: U.soloNumeros(f.whatsapp.value), hora_apertura: +f.hora_apertura.value, hora_cierre: +f.hora_cierre.value,
        hora_noche: +f.hora_noche.value, finde_noche: f.finde_noche.checked, abono_tipo: f.abono_tipo.value,
        abono_valor: Math.max(0, Math.round(+f.abono_valor.value || 0)), politica: f.politica.value.trim(),
        metodos_pago: $$('.met', mets).map(r => ({ nombre: $('[data-k=nombre]', r).value.trim(), dato: $('[data-k=dato]', r).value.trim(), titular: $('[data-k=titular]', r).value.trim() })).filter(x => x.nombre && x.dato),
      };
      if (cambios.hora_cierre <= cambios.hora_apertura) return toast('La hora de cierre debe ser después de la de apertura.', true);
      if (cambios.abono_tipo === 'porcentaje' && cambios.abono_valor > 100) return toast('El porcentaje no puede pasar de 100.', true);
      b.disabled = true;
      try { neg = await store.guardarNegocio(cambios); toast('¡Guardado! Ya se ve en tu página.'); } catch (x) { toast(x.message, true); }
      b.disabled = false;
    };
    $$('#lcanchas form', v).forEach(f => f.onsubmit = async e => {
      e.preventDefault(); const b = f.querySelector('[type=submit]'); b.disabled = true;
      try {
        await store.guardarCancha({ id: f.dataset.c, nombre: f.nombre.value.trim(), tipo: f.tipo.value.trim(), descripcion: f.descripcion.value.trim(), precio_hora: Math.round(+f.precio_hora.value || 0), precio_noche: Math.round(+f.precio_noche.value || 0), activa: f.activa.checked });
        canchas = await store.todasLasCanchas(); toast('Cancha guardada.');
      } catch (x) { toast(x.message, true); }
      b.disabled = false;
    });
    $('#addc', v).onclick = async () => {
      try { await store.guardarCancha({ nombre: 'Cancha ' + (canchas.length + 1), tipo: 'Fútbol 5', descripcion: '', precio_hora: 80000, precio_noche: 110000, activa: false }); canchas = await store.todasLasCanchas(); render(); toast('Cancha creada. Ajusta los datos y márcala como visible.'); }
      catch (x) { toast(x.message, true); }
    };
  }

  /* ================= HOJAS ================= */
  function abrirHoja(html) {
    const bg = document.createElement('div'); bg.className = 'sheet-bg';
    bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
    document.body.appendChild(bg); document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => bg.classList.add('on'));
    const cerrar = () => { bg.classList.remove('on'); document.body.style.overflow = ''; setTimeout(() => bg.remove(), 380); document.removeEventListener('keydown', k); };
    const k = e => { if (e.key === 'Escape') cerrar(); };
    document.addEventListener('keydown', k);
    bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('[data-cerrar]')) cerrar(); });
    return { el: bg.querySelector('.sheet'), cerrar };
  }

  async function verComprobante(id) {
    const r = reservas.find(x => x.id === id); if (!r || !r.comprobante) return toast('Esta reserva no tiene comprobante.');
    const h = abrirHoja(`<div class="sheet-h"><h3>Comprobante</h3><button class="iconbtn" data-cerrar aria-label="Cerrar">${IC.x}</button></div><div class="loading" style="min-height:200px"><span class="spin"></span></div>`);
    try {
      const u = await store.urlComprobante(r.comprobante);
      h.el.querySelector('.loading').outerHTML = /\.pdf$/i.test(r.comprobante) || /^data:application\/pdf/.test(u)
        ? `<a class="btn m full" href="${U.esc(u)}" target="_blank" rel="noopener">Abrir PDF</a>`
        : `<img class="visor" src="${U.esc(u)}" alt="Comprobante de ${U.esc(r.cliente_nombre)}"><p class="mut" style="text-align:center;margin-top:10px">Debe decir ${U.pesos(r.abono)} por ${U.esc(r.metodo_pago)}</p>`;
    } catch (e) { toast(e.message, true); h.cerrar(); }
  }

  function detalle(id) {
    const r = reservas.find(x => x.id === id); if (!r) return;
    const c = cn(r.cancha_id);
    const saldo = r.total - r.abono;
    const msgOk = `Hola ${r.cliente_nombre.split(' ')[0]} 👋 Tu reserva en ${neg.nombre} quedó CONFIRMADA ✅\n• ${c.nombre}\n• ${U.fechaLarga(r.fecha)}\n• ${U.rango(r.hora_inicio, r.duracion)}\nCódigo: ${r.codigo}\nRecibimos tu abono de ${U.pesos(r.abono)}. Saldo a pagar en la cancha: ${U.pesos(saldo)}. ¡Te esperamos!`;
    const msgNo = `Hola ${r.cliente_nombre.split(' ')[0]}, te escribimos de ${neg.nombre} por tu reserva ${r.codigo} (${U.fechaLarga(r.fecha)}, ${U.rango(r.hora_inicio, r.duracion)}). No nos llegó el abono de ${U.pesos(r.abono)}. ¿Nos ayudas a revisarlo?`;
    const h = abrirHoja(`<div class="sheet-h"><h3>${U.esc(r.cliente_nombre)}</h3><button class="iconbtn" data-cerrar aria-label="Cerrar">${IC.x}</button></div>
      <div class="det">
        <div>${pill(r.estado)} ${r.saldo_pagado ? '<span class="pill st-confirmada">Saldo pagado</span>' : ''} <span class="pill">Código ${U.esc(r.codigo)}</span></div>
        <div class="resumen">
          <div class="r"><span>Cancha</span><b>${U.esc(c.nombre)} · ${U.esc(c.tipo)}</b></div>
          <div class="r"><span>Día</span><b>${U.fechaLarga(r.fecha)}</b></div>
          <div class="r"><span>Hora</span><b>${U.rango(r.hora_inicio, r.duracion)}</b></div>
          <div class="r"><span>Celular</span><b><a href="tel:${U.esc(U.soloNumeros(r.cliente_telefono))}">${U.esc(r.cliente_telefono)}</a></b></div>
          <div class="r"><span>Total</span><b>${U.pesos(r.total)}</b></div>
          <div class="r"><span>Abono</span><b>${U.pesos(r.abono)}${r.metodo_pago ? ' · ' + U.esc(r.metodo_pago) : ''}</b></div>
          <div class="r"><span>Saldo en cancha</span><b>${U.pesos(saldo)}</b></div>
          <div class="r"><span>Reservó</span><b>${new Date(r.created_at).toLocaleString('es-CO', { timeZone: 'America/Bogota', dateStyle: 'medium', timeStyle: 'short' })} · ${r.origen === 'web' ? 'por la página' : 'manual'}</b></div>
          ${r.notas ? `<div class="r"><span>Notas</span><b>${U.esc(r.notas)}</b></div>` : ''}
        </div>
        ${r.comprobante ? `<button class="btn o full" data-vercomp>Ver comprobante del abono</button>` : ''}
        <div class="acciones">
          ${r.estado === 'pendiente' ? `<button class="btn ok" data-a="confirmar">✓ Llegó el abono</button><button class="btn bad" data-a="rechazar">No llegó</button>` : ''}
          ${['confirmada', 'completada'].includes(r.estado) && !r.saldo_pagado && saldo > 0 ? `<button class="btn m" data-a="saldo">Cobré el saldo (${U.pesos(saldo)})</button>` : ''}
          ${r.estado === 'confirmada' ? `<button class="btn o" data-a="jugada">Marcar como jugada</button>` : ''}
          ${['pendiente', 'confirmada'].includes(r.estado) ? `<button class="btn bad" data-a="cancelar">Cancelar reserva</button>` : ''}
          ${['rechazada', 'cancelada'].includes(r.estado) ? `<button class="btn o" data-a="reactivar">Volver a activar</button>` : ''}
        </div>
        <div class="acciones">
          <a class="btn wa" target="_blank" rel="noopener" href="${U.waLink(r.cliente_telefono, r.estado === 'rechazada' ? msgNo : msgOk)}">${IC.wa}${r.estado === 'rechazada' ? 'Escribirle' : 'Enviar confirmación'}</a>
        </div>
      </div>`);
    const v = h.el.querySelector('[data-vercomp]'); if (v) v.onclick = () => verComprobante(r.id);
    $$('[data-a]', h.el).forEach(b => b.onclick = async () => { b.disabled = true; const ok = await accion(b.dataset.a, r.id); if (ok) { h.cerrar(); if (b.dataset.a === 'confirmar') setTimeout(() => detalle(r.id), 420); } else b.disabled = false; });
  }

  async function accion(a, id) {
    const r = reservas.find(x => x.id === id); if (!r) return false;
    const cambios = { confirmar: { estado: 'confirmada' }, rechazar: { estado: 'rechazada' }, cancelar: { estado: 'cancelada' }, saldo: { saldo_pagado: true }, jugada: { estado: 'completada' }, reactivar: { estado: 'pendiente' } }[a];
    if ((a === 'rechazar' || a === 'cancelar') && !confirm(a === 'rechazar' ? '¿Seguro que el abono no llegó? El horario quedará libre otra vez.' : '¿Cancelar esta reserva? El horario quedará libre.')) return false;
    try {
      const nueva = await store.actualizarReserva(id, cambios);
      Object.assign(r, nueva);
      toast({ confirmar: '✅ Confirmada. Avísale por WhatsApp.', rechazar: 'Reserva rechazada. El horario quedó libre.', cancelar: 'Reserva cancelada.', saldo: '💰 Saldo cobrado.', jugada: 'Marcada como jugada.', reactivar: 'Reserva activa otra vez.' }[a]);
      render(); return true;
    } catch (e) { toast(e.message, true); return false; }
  }

  function hojaManual(pre = {}) {
    const act = canchas.filter(c => c.activa);
    let horas = ''; for (let x = neg.hora_apertura; x < neg.hora_cierre; x++) horas += `<option value="${x}" ${x === pre.hora ? 'selected' : ''}>${U.hora(x)}</option>`;
    const h = abrirHoja(`<div class="sheet-h"><h3>Nueva reserva</h3><button class="iconbtn" data-cerrar aria-label="Cerrar">${IC.x}</button></div>
      <form class="form" id="fm">
        <div class="row2"><label class="field"><span>Cancha</span><select class="in" name="cancha">${act.map(c => `<option value="${c.id}" ${c.id === pre.cancha_id ? 'selected' : ''}>${U.esc(c.nombre)}</option>`).join('')}</select></label>
          <label class="field"><span>Día</span><input class="in" type="date" name="fecha" value="${pre.fecha || U.hoy()}" required></label></div>
        <div class="row2"><label class="field"><span>Hora</span><select class="in" name="hora">${horas}</select></label>
          <label class="field"><span>Duración</span><select class="in" name="dur"><option value="1">1 hora</option><option value="2">2 horas</option><option value="3">3 horas</option><option value="4">4 horas</option></select></label></div>
        <div class="row2"><label class="field"><span>Nombre</span><input class="in" name="nombre" required></label>
          <label class="field"><span>Celular</span><input class="in" name="tel" inputmode="tel" required></label></div>
        <div class="row2"><label class="field"><span>Abono recibido ($)</span><input class="in" name="abono" type="number" min="0" step="1000" value="0"></label>
          <label class="field"><span>¿Cómo pagó?</span><select class="in" name="metodo"><option>Efectivo</option>${(neg.metodos_pago || []).map(m => `<option>${U.esc(m.nombre)}</option>`).join('')}</select></label></div>
        <p class="mut" id="mtotal" style="font-size:14px"></p>
        <button class="btn y full" type="submit">Guardar reserva</button>
      </form>`);
    const f = h.el.querySelector('#fm');
    const calc = () => { const c = canchas.find(x => x.id === f.cancha.value); if (c && f.fecha.value) $('#mtotal', h.el).textContent = 'Total: ' + U.pesos(U.total(neg, c, f.fecha.value, +f.hora.value, +f.dur.value)); };
    f.onchange = calc; calc();
    f.onsubmit = async e => {
      e.preventDefault(); const b = f.querySelector('[type=submit]');
      if (+f.hora.value + +f.dur.value > neg.hora_cierre) return toast('Esa duración pasa la hora de cierre.', true);
      const choca = reservas.some(r => r.cancha_id === f.cancha.value && r.fecha === f.fecha.value && ACTIVAS.includes(r.estado) && r.hora_inicio < +f.hora.value + +f.dur.value && +f.hora.value < r.hora_inicio + r.duracion);
      if (choca) return toast('Ese horario ya está ocupado en esa cancha.', true);
      b.disabled = true;
      try {
        await store.crearReserva({ manual: true, cancha_id: f.cancha.value, fecha: f.fecha.value, hora_inicio: +f.hora.value, duracion: +f.dur.value, nombre: f.nombre.value.trim(), telefono: f.tel.value.trim(), abono: Math.round(+f.abono.value || 0), metodo: f.metodo.value });
        await cargar(); h.cerrar(); toast('Reserva guardada.'); render();
      } catch (x) { toast(x.message, true); b.disabled = false; }
    };
  }
})();
