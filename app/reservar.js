/* YaQuedó · Página pública de reservas */
(async function () {
  'use strict';
  const { U } = window.YQDatos;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $('#app');
  const DIAS = 14;

  const IC = {
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    cash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="3"/><circle cx="12" cy="12" r="2.5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="#1B1340" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="3"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  };
  const PALETAS = [['#5B3DF5', '#4A2EE0'], ['#1B1340', '#2a1f5c'], ['#14a06b', '#0f8a5b'], ['#ff7a45', '#f2602a']];
  const cancha_svg = (i) => {
    const [a, b] = PALETAS[i % PALETAS.length];
    let franjas = ''; for (let k = 0; k < 8; k++) franjas += `<rect x="${k * 40}" y="0" width="20" height="180" fill="${b}"/>`;
    return `<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="180" fill="${a}"/>${franjas}
      <g fill="none" stroke="rgba(255,255,255,.75)" stroke-width="3"><rect x="18" y="16" width="284" height="148" rx="6"/><line x1="160" y1="16" x2="160" y2="164"/><circle cx="160" cy="90" r="26"/>
      <rect x="18" y="56" width="34" height="68"/><rect x="268" y="56" width="34" height="68"/></g><circle cx="160" cy="90" r="4" fill="#fff"/>
      <g class="bal"><circle cx="210" cy="118" r="11" fill="#fff"/><path d="M210 111l5 4-2 6h-6l-2-6z" fill="#1B1340"/></g></svg>`;
  };

  /* ---------- estado ---------- */
  let store, neg, canchas = [], ocupados = [];
  const S = { cancha: null, fecha: U.hoy(), hora: null, dur: 1 };

  app.innerHTML = '<div class="loading"><span class="spin"></span></div>';
  try {
    store = await window.YQDatos.iniciar();
    ({ negocio: neg, canchas } = await store.negocio());
    await recargarOcupados();
  } catch (e) {
    app.innerHTML = `<div class="loading"><div style="text-align:center;max-width:34ch"><h2>Uy, algo falló</h2><p class="mut" style="margin-top:8px">${U.esc(e.message)}</p><button class="btn m" style="margin-top:18px" onclick="location.reload()">Intentar de nuevo</button></div></div>`;
    return;
  }
  document.title = neg.nombre + ' · Reserva tu cancha';
  if (canchas.length === 1) S.cancha = canchas[0].id;

  async function recargarOcupados() {
    ocupados = await store.ocupados(neg.id, U.hoy(), U.sumarDias(U.hoy(), DIAS));
  }

  /* ---------- estructura ---------- */
  const iniciales = neg.nombre.split(/\s+/).filter(w => w.length > 2 || /^\d/.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase() || neg.nombre.slice(0, 2).toUpperCase();
  const ahoraH = U.horaAhora();
  const abierto = ahoraH >= neg.hora_apertura && ahoraH < neg.hora_cierre;
  const desde = Math.min(...canchas.map(c => c.precio_hora));
  const textoAbono = neg.abono_tipo === 'porcentaje' ? `${neg.abono_valor} % de abono` : `abono de ${U.pesos(neg.abono_valor)}`;

  app.innerHTML = `
  <header class="top" id="top"><div class="wrap">
    <span class="logo" aria-hidden="true">${U.esc(iniciales)}</span><b>${U.esc(neg.nombre)}</b>
    ${neg.whatsapp ? `<a class="btn y sm" href="${U.waLink(neg.whatsapp, 'Hola, quiero info para reservar una cancha.')}" target="_blank" rel="noopener">${IC.wa}<span>WhatsApp</span></a>` : ''}
  </div></header>
  <section class="hero"><div class="wrap">
    <span class="open ${abierto ? '' : 'cerrado'}"><i></i>${abierto ? 'Abierto ahora' : 'Cerrado ahora · reserva para después'} · ${U.hora(neg.hora_apertura)} a ${U.hora(neg.hora_cierre)}</span>
    <h1><span class="ln"><span>Reserva tu cancha</span></span><span class="ln"><span>en <em>1 minuto.</em></span></span></h1>
    <p class="lead">${U.esc(neg.descripcion || 'Elige cancha, día y hora. Abonas y listo.')}</p>
    <div class="facts">
      ${neg.direccion ? `<span>${IC.pin}${U.esc(neg.direccion)}</span>` : ''}
      <span>${IC.cash}Desde ${U.pesos(desde)} la hora</span>
      <span>${IC.clock}Separas con ${textoAbono}</span>
    </div>
    <svg class="ball" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#fff" stroke="#1B1340" stroke-width="3"/><path d="M50 30l15 11-6 18H41l-6-18z" fill="#1B1340"/><path d="M50 30V8M65 41l20-8M59 59l12 18M41 59L29 77M35 41l-20-8" stroke="#1B1340" stroke-width="3"/></svg>
  </div>
  </section>
  <main class="wrap">
    <section class="step rv" id="p1"><div class="step-h"><span class="n">1</span><h2>Elige tu cancha</h2></div><div class="canchas" id="canchas"></div></section>
    <section class="step rv" id="p2"><div class="step-h"><span class="n">2</span><h2>¿Qué día?</h2></div><div class="dias" id="dias" role="listbox" aria-label="Días"></div></section>
    <section class="step rv" id="p3"><div class="step-h"><span class="n">3</span><h2>¿A qué hora?</h2></div>
      <div class="dur"><span class="mut" style="font-size:14px;font-weight:600">¿Cuánto tiempo?</span><div class="seg" id="dur">
        <button data-d="1" class="on">1 hora</button><button data-d="2">2 horas</button><button data-d="3">3 horas</button></div></div>
      <div id="horas"></div>
      <div class="leyenda"><span><i></i>Libre</span><span><i class="s"></i>Tu elección</span><span><i class="n"></i>Ocupada</span></div>
    </section>
    <section class="info rv">
      <div class="card"><h3>¿Cómo funciona?</h3><p>Eliges cancha, día y hora. Pagas el abono por ${U.esc(neg.metodos_pago.map(m => m.nombre).join(', ') || 'transferencia')} y subes el pantallazo. Te confirmamos por WhatsApp. El resto lo pagas en la cancha.</p></div>
      ${neg.direccion ? `<div class="card"><h3>¿Dónde queda?</h3><p>${U.esc(neg.direccion)}</p><a class="btn o sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(neg.direccion)}">${IC.pin}Ver en el mapa</a></div>` : ''}
      ${neg.politica ? `<div class="card"><h3>Para tener en cuenta</h3><p>${U.esc(neg.politica)}</p>${neg.instagram ? `<a class="btn o sm" target="_blank" rel="noopener" href="https://instagram.com/${encodeURIComponent(neg.instagram)}">${IC.ig}@${U.esc(neg.instagram)}</a>` : ''}</div>` : ''}
    </section>
  </main>
  <footer>Página de reservas hecha por <a href="https://yaquedoweb.github.io/" target="_blank" rel="noopener">YaQuedó</a> · Que te vean, les guste y reserven.</footer>
  <div class="barra" id="barra"><div class="in2"><div class="res"><b id="b-total"></b><small id="b-txt"></small></div><button class="btn y" id="b-go">Reservar</button></div></div>
  <div class="toasts" id="toasts"></div>`;

  /* ---------- pintar ---------- */
  function pintarCanchas() {
    $('#canchas').innerHTML = canchas.map((c, i) => `
      <button class="cancha ${S.cancha === c.id ? 'sel' : ''}" data-id="${c.id}" aria-pressed="${S.cancha === c.id}">
        <div class="pic">${c.foto_url ? `<img src="${U.esc(c.foto_url)}" alt="" loading="lazy">` : cancha_svg(i)}<span class="tag">${U.esc(c.tipo)}</span><span class="chk">${IC.check}</span></div>
        <div class="bd"><h3>${U.esc(c.nombre)}</h3>${c.descripcion ? `<span class="ds">${U.esc(c.descripcion)}</span>` : ''}
          <div class="precios"><span>Día <b>${U.pesos(c.precio_hora)}</b></span><span>Noche${neg.finde_noche ? ' y finde' : ''} <b>${U.pesos(c.precio_noche)}</b></span></div>
          <span class="ds" style="font-size:12px">Por hora · noche desde las ${U.hora(neg.hora_noche)}</span></div>
      </button>`).join('') || '<div class="vacio">Pronto publicaremos las canchas.</div>';
    $('#p1').classList.toggle('done', !!S.cancha);
  }
  function pintarDias() {
    const hoy = U.hoy(); let html = '';
    for (let i = 0; i < DIAS; i++) {
      const f = U.sumarDias(hoy, i);
      html += `<button class="dia ${S.fecha === f ? 'sel' : ''}" data-f="${f}" role="option" aria-selected="${S.fecha === f}">
        <small>${i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : U.nombreDia(f)}</small><b>${+f.slice(8)}</b><em>${U.mesCorto(f)}</em></button>`;
    }
    $('#dias').innerHTML = html;
    $('#p2').classList.add('done');
  }
  function libre(canchaId, fecha, h, dur) {
    if (h + dur > neg.hora_cierre) return false;
    if (fecha === U.hoy() && h <= U.horaAhora()) return false;
    return !ocupados.some(o => o.cancha_id === canchaId && o.fecha === fecha && o.hora_inicio < h + dur && h < o.hora_inicio + o.duracion);
  }
  function pintarHoras() {
    const box = $('#horas');
    if (!S.cancha) { box.innerHTML = '<div class="vacio">Primero elige una cancha arriba 👆</div>'; return; }
    const c = canchas.find(x => x.id === S.cancha);
    let html = '', libres = 0;
    for (let h = neg.hora_apertura; h < neg.hora_cierre; h++) {
      const ok = libre(c.id, S.fecha, h, S.dur);
      if (ok) libres++;
      const precio = U.total(neg, c, S.fecha, h, Math.min(S.dur, neg.hora_cierre - h));
      html += `<button class="h ${ok ? '' : 'no'} ${S.hora === h ? 'sel' : ''}" data-h="${h}" ${ok ? '' : 'disabled aria-disabled="true"'} style="animation-delay:${(h - neg.hora_apertura) * 18}ms">
        <b>${U.hora(h)}</b><small>${ok ? U.pesos(precio) : (S.fecha === U.hoy() && h <= U.horaAhora() ? 'Ya pasó' : 'Ocupada')}</small></button>`;
    }
    box.innerHTML = libres ? `<div class="horas">${html}</div>` : `<div class="vacio">Este día ya no hay horas libres en ${U.esc(c.nombre)}. Prueba otro día u otra cancha.</div>`;
    $('#p3').classList.toggle('done', S.hora != null);
  }
  function pintarBarra() {
    const listo = S.cancha && S.hora != null;
    $('#barra').classList.toggle('on', !!listo);
    if (!listo) return;
    const c = canchas.find(x => x.id === S.cancha);
    const total = U.total(neg, c, S.fecha, S.hora, S.dur);
    $('#b-total').textContent = U.pesos(total);
    $('#b-txt').textContent = `${c.nombre} · ${U.nombreDia(S.fecha)} ${+S.fecha.slice(8)} · ${U.rango(S.hora, S.dur)}`;
  }
  const todo = () => { pintarCanchas(); pintarDias(); pintarHoras(); pintarBarra(); };
  todo();

  /* ---------- eventos ---------- */
  $('#canchas').addEventListener('click', e => {
    const b = e.target.closest('.cancha'); if (!b) return;
    S.cancha = b.dataset.id;
    if (S.hora != null && !libre(S.cancha, S.fecha, S.hora, S.dur)) S.hora = null;
    pintarCanchas(); pintarHoras(); pintarBarra();
    if (window.innerWidth < 760) setTimeout(() => $('#p2').scrollIntoView({ behavior: 'smooth', block: 'start' }), 250);
  });
  $('#dias').addEventListener('click', e => {
    const b = e.target.closest('.dia'); if (!b) return;
    S.fecha = b.dataset.f; S.hora = null; pintarDias(); pintarHoras(); pintarBarra();
  });
  $('#dur').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    S.dur = +b.dataset.d; $$('#dur button').forEach(x => x.classList.toggle('on', x === b));
    if (S.hora != null && !libre(S.cancha, S.fecha, S.hora, S.dur)) S.hora = null;
    pintarHoras(); pintarBarra();
  });
  $('#horas').addEventListener('click', e => {
    const b = e.target.closest('.h'); if (!b || b.disabled) return;
    S.hora = +b.dataset.h; pintarHoras(); pintarBarra();
  });
  $('#b-go').addEventListener('click', abrirPago);
  document.addEventListener('click', e => {
    const b = e.target.closest('.btn'); if (!b) return;
    const r = b.getBoundingClientRect(), s = document.createElement('span'), d = Math.max(r.width, r.height);
    s.className = 'rip'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(s); setTimeout(() => s.remove(), 650);
  });
  const top = $('#top');
  addEventListener('scroll', () => top.classList.toggle('solid', scrollY > 30), { passive: true });
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .12 });
  $$('.rv').forEach(el => io.observe(el));
  // si otra persona reserva mientras miras, refresca las horas
  setInterval(async () => { if (document.hidden) return; try { await recargarOcupados(); if (S.hora != null && !libre(S.cancha, S.fecha, S.hora, S.dur)) { S.hora = null; toast('Esa hora la acaban de tomar. Elige otra.', true); } pintarHoras(); pintarBarra(); } catch (e) { } }, 45000);

  function toast(msg, bad) {
    const t = document.createElement('div'); t.className = 'toast' + (bad ? ' bad' : ''); t.textContent = msg;
    $('#toasts').appendChild(t); setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, 3800);
  }

  /* ---------- hoja de pago ---------- */
  function abrirHoja(html) {
    const bg = document.createElement('div'); bg.className = 'sheet-bg';
    bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
    document.body.appendChild(bg); document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => bg.classList.add('on'));
    const cerrar = () => { bg.classList.remove('on'); document.body.style.overflow = ''; setTimeout(() => bg.remove(), 380); };
    bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('[data-cerrar]')) cerrar(); });
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { cerrar(); document.removeEventListener('keydown', k); } });
    return { el: bg.querySelector('.sheet'), cerrar };
  }

  function abrirPago() {
    const c = canchas.find(x => x.id === S.cancha);
    const total = U.total(neg, c, S.fecha, S.hora, S.dur);
    const abono = U.abono(neg, total);
    const metodos = neg.metodos_pago || [];
    let metodo = metodos[0] ? metodos[0].nombre : '';
    let archivo = null;
    let guardado = {}; try { guardado = JSON.parse(localStorage.getItem('yq_cliente') || '{}'); } catch (e) { }

    const h = abrirHoja(`
      <div class="sheet-h"><h3>Separa tu cancha</h3><button class="iconbtn" data-cerrar aria-label="Cerrar">${IC.x}</button></div>
      <div class="resumen">
        <div class="r"><span>Cancha</span><b>${U.esc(c.nombre)} · ${U.esc(c.tipo)}</b></div>
        <div class="r"><span>Día</span><b>${U.fechaLarga(S.fecha)}</b></div>
        <div class="r"><span>Hora</span><b>${U.rango(S.hora, S.dur)}</b></div>
        <div class="r"><span>Total</span><b>${U.pesos(total)}</b></div>
      </div>
      ${abono > 0 ? `<div class="abono"><div><small>Abona ahora para separar</small>Lo demás (${U.pesos(total - abono)}) lo pagas en la cancha.</div><b>${U.pesos(abono)}</b></div>` : ''}
      <form class="form" id="f" novalidate>
        <div class="row2 st">
          <label class="field"><span>Tu nombre</span><input class="in" name="nombre" autocomplete="name" required value="${U.esc(guardado.nombre || '')}" placeholder="Ej. Andrés Gómez"></label>
          <label class="field"><span>Tu celular (WhatsApp)</span><input class="in" name="tel" type="tel" inputmode="tel" autocomplete="tel" required value="${U.esc(guardado.tel || '')}" placeholder="300 123 4567"></label>
        </div>
        ${abono > 0 ? `
        <div>
          <span style="font-weight:600;font-size:14px">Paga el abono por:</span>
          <div class="metodos" id="mets">${metodos.map((m, i) => `<button type="button" data-i="${i}" class="${i === 0 ? 'on' : ''}">${U.esc(m.nombre)}</button>`).join('')}</div>
          <div id="llave"></div>
          <label class="drop" id="drop"><input type="file" id="file" accept="image/*,application/pdf" class="sr">
            <span id="dropin">${IC.up}<b>Sube el pantallazo del pago</b><small>Foto o PDF del comprobante</small></span></label>
        </div>` : ''}
        ${neg.politica ? `<label class="chk"><input type="checkbox" id="acepto" required><span>${U.esc(neg.politica)}</span></label>` : ''}
        <div class="err" id="err" hidden></div>
        <button class="btn y full" id="enviar" type="submit">Enviar reserva</button>
      </form>`);

    const pintarLlave = () => {
      const m = metodos.find(x => x.nombre === metodo); if (!m) return;
      h.el.querySelector('#llave').innerHTML = `<div class="llave"><div class="tx"><small>${U.esc(m.nombre)}${m.titular ? ' · a nombre de ' + U.esc(m.titular) : ''}</small><b>${U.esc(m.dato)}</b>${m.qr ? `<img src="${U.esc(m.qr)}" alt="Código QR de ${U.esc(m.nombre)}">` : ''}</div>
        <button type="button" class="btn o sm" id="copiar">${IC.copy}Copiar</button></div>`;
      h.el.querySelector('#copiar').onclick = async () => {
        try { await navigator.clipboard.writeText(m.dato); toast('Copiado: ' + m.dato); } catch (e) { toast('Mantén presionado para copiar'); }
      };
    };
    if (abono > 0) {
      pintarLlave();
      h.el.querySelector('#mets').onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        metodo = metodos[+b.dataset.i].nombre; $$('#mets button', h.el).forEach(x => x.classList.toggle('on', x === b)); pintarLlave();
      };
      h.el.querySelector('#file').onchange = e => {
        archivo = e.target.files[0] || null; if (!archivo) return;
        const drop = h.el.querySelector('#drop'); drop.classList.add('ok');
        const prev = /^image\//.test(archivo.type) ? `<img src="${URL.createObjectURL(archivo)}" alt="Vista previa del comprobante">` : '';
        h.el.querySelector('#dropin').innerHTML = `${prev}<b>✓ ${U.esc(archivo.name.slice(0, 40))}</b><small>Toca para cambiarlo</small>`;
      };
    }
    const err = m => { const e = h.el.querySelector('#err'); e.textContent = m; e.hidden = !m; if (m) e.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };

    h.el.querySelector('#f').onsubmit = async e => {
      e.preventDefault(); err('');
      const f = e.target, nombre = f.nombre.value.trim(), tel = f.tel.value.trim();
      if (nombre.length < 2) return err('Escribe tu nombre.');
      if (U.soloNumeros(tel).length < 7) return err('Escribe un celular válido para confirmarte.');
      if (abono > 0 && !archivo) return err('Sube el pantallazo del abono para separar la cancha.');
      if (archivo && archivo.size > 8 * 1024 * 1024) return err('El archivo pesa mucho (máx. 8 MB). Sube un pantallazo.');
      if (h.el.querySelector('#acepto') && !h.el.querySelector('#acepto').checked) return err('Acepta las condiciones para continuar.');
      const btn = h.el.querySelector('#enviar'); btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Enviando…';
      try {
        try { localStorage.setItem('yq_cliente', JSON.stringify({ nombre, tel })); } catch (x) { }
        const comprobante = archivo ? await store.subirComprobante(archivo) : null;
        const r = await store.crearReserva({ cancha_id: c.id, fecha: S.fecha, hora_inicio: S.hora, duracion: S.dur, nombre, telefono: tel, metodo, comprobante });
        h.cerrar();
        exito(r, c, nombre);
        await recargarOcupados(); S.hora = null; pintarHoras(); pintarBarra();
      } catch (x) {
        err(x.message || 'No se pudo enviar. Intenta de nuevo.');
        btn.disabled = false; btn.textContent = 'Enviar reserva';
        await recargarOcupados().catch(() => { }); pintarHoras();
      }
    };
  }

  function exito(r, c, nombre) {
    const fecha = U.fechaLarga(S.fecha), hora = U.rango(S.hora, S.dur);
    const msg = `Hola ${neg.nombre} 👋 Acabo de reservar por la página:\n• ${c.nombre} (${c.tipo})\n• ${fecha}\n• ${hora}\n• Código: ${r.codigo}\nYa envié el abono de ${U.pesos(r.abono)}. Mi nombre es ${nombre}.`;
    confeti();
    abrirHoja(`<div class="listo">
      <div class="big"><svg viewBox="0 0 24 24" fill="none" stroke="#FFD23F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
      <h3>¡Ya quedó!</h3>
      <span class="cod">${U.esc(r.codigo)}</span>
      <p><b style="color:var(--d)">${U.esc(c.nombre)} · ${fecha} · ${hora}</b></p>
      <p style="margin-top:10px">Tu cancha queda separada. ${r.abono ? 'Apenas revisemos tu abono te confirmamos por WhatsApp.' : ''} Guarda este código.</p>
      <div class="acc">
        ${neg.whatsapp ? `<a class="btn wa full" target="_blank" rel="noopener" href="${U.waLink(neg.whatsapp, msg)}">${IC.wa}Avisar por WhatsApp</a>` : ''}
        <button class="btn o full" data-cerrar>Listo</button>
      </div></div>`);
  }

  function confeti() {
    const box = document.createElement('div'); box.className = 'confeti';
    const cols = ['#FFD23F', '#5B3DF5', '#fff', '#14a06b', '#ff7a45'];
    for (let i = 0; i < 70; i++) {
      const p = document.createElement('i');
      p.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};animation-duration:${1.8 + Math.random() * 1.6}s;animation-delay:${Math.random() * .4}s;transform:rotate(${Math.random() * 360}deg)`;
      box.appendChild(p);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 4200);
  }
})();
