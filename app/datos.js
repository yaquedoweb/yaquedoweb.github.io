/* YaQuedó · Reservas — capa de datos.
   Dos modos con la MISMA interfaz:
   - DEMO: sin backend, todo se guarda en este navegador (localStorage). Sirve para mostrar y vender.
   - SUPABASE: datos reales compartidos entre la página pública y el panel del dueño.
   El modo se elige en la config de cada página (window.YQ). */
(function () {
  'use strict';
  const CFG = window.YQ || {};
  const TZ = 'America/Bogota';

  /* ---------------- utilidades ---------------- */
  const U = {
    pesos(n) { return '$' + Math.round(n || 0).toLocaleString('es-CO'); },
    hoy() { return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date()); },
    horaAhora() { return +new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', hour12: false }).format(new Date()) % 24; },
    sumarDias(iso, d) { const t = new Date(iso + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + d); return t.toISOString().slice(0, 10); },
    diaSemana(iso) { return new Date(iso + 'T12:00:00Z').getUTCDay(); }, // 0 dom … 6 sáb
    esFinde(iso) { const d = U.diaSemana(iso); return d === 0 || d === 6; },
    nombreDia(iso, largo) {
      return new Intl.DateTimeFormat('es-CO', { weekday: largo ? 'long' : 'short', timeZone: 'UTC' })
        .format(new Date(iso + 'T12:00:00Z')).replace('.', '');
    },
    fechaLarga(iso) {
      const t = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
          .format(new Date(iso + 'T12:00:00Z')).replace(/ De /g, ' de ');
      return t.charAt(0).toUpperCase() + t.slice(1);
    },
    fechaCorta(iso) {
      return new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', timeZone: 'UTC' })
        .format(new Date(iso + 'T12:00:00Z')).replace('.', '');
    },
    mesCorto(iso) { return new Intl.DateTimeFormat('es-CO', { month: 'short', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z')).replace('.', ''); },
    hora(h) { const hh = ((h + 11) % 12) + 1; return hh + (h < 12 || h === 24 ? ' am' : ' pm'); },
    rango(h, d) { return U.hora(h) + ' – ' + U.hora(h + d); },
    precioHora(neg, cancha, fecha, h) {
      return (h >= neg.hora_noche || (neg.finde_noche && U.esFinde(fecha))) ? cancha.precio_noche : cancha.precio_hora;
    },
    total(neg, cancha, fecha, h, dur) {
      let t = 0; for (let i = h; i < h + dur; i++) t += U.precioHora(neg, cancha, fecha, i); return t;
    },
    abono(neg, total) {
      if (neg.abono_tipo === 'porcentaje') return Math.min(total, Math.ceil(total * neg.abono_valor / 100 / 1000) * 1000);
      return Math.min(neg.abono_valor, total);
    },
    esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
    soloNumeros(s) { return String(s || '').replace(/\D/g, ''); },
    waLink(num, texto) {
      let n = U.soloNumeros(num); if (n.length === 10) n = '57' + n;
      return 'https://wa.me/' + n + (texto ? '?text=' + encodeURIComponent(texto) : '');
    },
    /* Reduce fotos grandes antes de subirlas (los pantallazos pesan mucho) */
    async comprimir(file) {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 400 * 1024) return file;
      try {
        const bmp = await createImageBitmap(file);
        const k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
        cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
        const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.8));
        return blob ? new File([blob], 'comprobante.jpg', { type: 'image/jpeg' }) : file;
      } catch (e) { return file; }
    },
  };

  /* ---------------- MODO DEMO ---------------- */
  function datosDemo() {
    const neg = {
      id: 'demo', slug: CFG.negocio || 'demo-canchas', nombre: 'Canchas El Golazo', tipo: 'Canchas sintéticas',
      descripcion: 'Canchas sintéticas techadas, luces LED, parqueadero y cafetería. Trae a tu parche.',
      direccion: 'Cra 68 #12-34, Kennedy, Bogotá', ciudad: 'Bogotá', whatsapp: '573022457682', instagram: 'yaquedo.web',
      hora_apertura: 7, hora_cierre: 23, hora_noche: 18, finde_noche: true,
      abono_tipo: 'porcentaje', abono_valor: 50,
      metodos_pago: [
        { nombre: 'Bre-B', dato: '@elgolazo', titular: 'Canchas El Golazo' },
        { nombre: 'Nequi', dato: '300 123 4567', titular: 'Juan Pérez' },
        { nombre: 'Daviplata', dato: '300 123 4567', titular: 'Juan Pérez' },
      ],
      politica: 'Puedes cambiar tu reserva hasta 6 horas antes. Si no llegas, el abono no se devuelve.',
      activo: true,
    };
    const canchas = [
      { id: 'c1', negocio_id: 'demo', nombre: 'Cancha 1', tipo: 'Fútbol 5', descripcion: 'Techada · grama nueva', foto_url: '', precio_hora: 80000, precio_noche: 110000, activa: true, orden: 1 },
      { id: 'c2', negocio_id: 'demo', nombre: 'Cancha 2', tipo: 'Fútbol 5', descripcion: 'Techada', foto_url: '', precio_hora: 80000, precio_noche: 110000, activa: true, orden: 2 },
      { id: 'c3', negocio_id: 'demo', nombre: 'Cancha 3', tipo: 'Fútbol 7', descripcion: 'Con graderías', foto_url: '', precio_hora: 110000, precio_noche: 150000, activa: true, orden: 3 },
      { id: 'c4', negocio_id: 'demo', nombre: 'La Grande', tipo: 'Fútbol 8', descripcion: 'Al aire libre · la más grande', foto_url: '', precio_hora: 140000, precio_noche: 180000, activa: true, orden: 4 },
    ];
    // Reservas de ejemplo: últimas 3 semanas y próximos días
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const nombres = ['Andrés Gómez', 'Laura Rincón', 'Felipe Torres', 'Camilo Ruiz', 'Sebastián Díaz', 'Valentina Mora', 'Juan David Ríos', 'Natalia Castro', 'Diego Herrera', 'Mateo Vargas', 'Carolina Pinto', 'Santiago León'];
    const metodos = ['Bre-B', 'Nequi', 'Daviplata'];
    const hoy = U.hoy(), ahora = U.horaAhora();
    const reservas = []; let n = 0;
    for (let d = -20; d <= 6; d++) {
      const f = U.sumarDias(hoy, d);
      const cuantas = U.esFinde(f) ? 9 : 5;
      for (let k = 0; k < cuantas; k++) {
        const c = canchas[Math.floor(rnd() * canchas.length)];
        const h = rnd() < 0.75 ? 17 + Math.floor(rnd() * 5) : 8 + Math.floor(rnd() * 9);
        const dur = rnd() < 0.8 ? 1 : 2;
        if (h + dur > neg.hora_cierre) continue;
        if (reservas.some(r => r.cancha_id === c.id && r.fecha === f && r.hora_inicio < h + dur && h < r.hora_inicio + r.duracion)) continue;
        const total = U.total(neg, c, f, h, dur);
        const pasada = d < 0 || (d === 0 && h + dur <= ahora);
        let estado = pasada ? (rnd() < 0.08 ? 'cancelada' : 'completada') : (rnd() < 0.12 ? 'pendiente' : 'confirmada');
        const web = rnd() < 0.8;
        reservas.push({
          id: 'r' + (++n), codigo: (Math.floor(rnd() * 0xffffff)).toString(16).toUpperCase().padStart(6, '0'),
          negocio_id: 'demo', cancha_id: c.id, fecha: f, hora_inicio: h, duracion: dur,
          cliente_nombre: nombres[Math.floor(rnd() * nombres.length)], cliente_telefono: '3' + String(Math.floor(rnd() * 1e9)).padStart(9, '0'),
          total, abono: web ? U.abono(neg, total) : 0, metodo_pago: web ? metodos[Math.floor(rnd() * 3)] : 'Efectivo',
          comprobante: web ? 'demo' : null, estado, saldo_pagado: estado === 'completada', origen: web ? 'web' : 'manual', notas: '',
          created_at: new Date(Date.now() - (20 - d) * 36e5 * 5 - rnd() * 36e5 * 24).toISOString(),
        });
      }
    }
    return { neg, canchas, reservas };
  }

  function DemoStore() {
    const KEY = 'yq_demo_' + (CFG.negocio || 'demo') + '_v1';
    const leer = () => {
      try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.neg) return j; } catch (e) { }
      const d = datosDemo(); guardar(d); return d;
    };
    const guardar = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { console.warn('No se pudo guardar', e); } };
    let mem = null; const db = () => mem || (mem = leer());
    const write = () => { guardar(mem); };
    const oyentes = [];
    window.addEventListener('storage', e => {
      if (e.key !== KEY) return;
      const antes = new Set(db().reservas.map(r => r.id));
      mem = null;
      const nuevas = db().reservas.filter(r => !antes.has(r.id));
      oyentes.forEach(fn => fn(nuevas, true));
    });
    const demoProof = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 640"><rect width="360" height="640" fill="#F3F1FF"/><rect x="30" y="60" width="300" height="420" rx="28" fill="#fff"/><circle cx="180" cy="150" r="44" fill="#5B3DF5"/><path d="M160 150l14 14 28-30" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="180" y="240" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="700" fill="#1B1340">¡Envío exitoso!</text><text x="180" y="280" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#5d5878">Comprobante de ejemplo</text><text x="180" y="340" text-anchor="middle" font-family="sans-serif" font-size="30" font-weight="700" fill="#1B1340">$55.000</text><text x="180" y="400" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#5d5878">Modo demo</text></svg>');

    return {
      modo: 'demo',
      async negocio() { const d = db(); return { negocio: d.neg, canchas: d.canchas.filter(c => c.activa).sort((a, b) => a.orden - b.orden) }; },
      async ocupados(_neg, desde, hasta) {
        return db().reservas.filter(r => r.fecha >= desde && r.fecha <= hasta && !['rechazada', 'cancelada'].includes(r.estado))
          .map(r => ({ cancha_id: r.cancha_id, fecha: r.fecha, hora_inicio: r.hora_inicio, duracion: r.duracion }));
      },
      async subirComprobante(file) {
        const f = await U.comprimir(file);
        if (f.size > 1.5e6) return 'demo'; // en demo no guardamos archivos enormes
        return await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => res('demo'); fr.readAsDataURL(f); });
      },
      async crearReserva(p) {
        const d = db(); mem = null; const fresh = db(); // relee por si otra pestaña cambió algo
        const c = fresh.canchas.find(x => x.id === p.cancha_id);
        const choca = fresh.reservas.some(r => r.cancha_id === p.cancha_id && r.fecha === p.fecha && !['rechazada', 'cancelada'].includes(r.estado)
          && r.hora_inicio < p.hora_inicio + p.duracion && p.hora_inicio < r.hora_inicio + r.duracion);
        if (choca) throw new Error('Alguien acaba de reservar ese horario. Elige otro, porfa.');
        const total = U.total(fresh.neg, c, p.fecha, p.hora_inicio, p.duracion);
        const r = {
          id: 'r' + Date.now(), codigo: Math.random().toString(16).slice(2, 8).toUpperCase(), negocio_id: 'demo',
          cancha_id: p.cancha_id, fecha: p.fecha, hora_inicio: p.hora_inicio, duracion: p.duracion,
          cliente_nombre: p.nombre, cliente_telefono: p.telefono, total, abono: p.manual ? (p.abono || 0) : U.abono(fresh.neg, total),
          metodo_pago: p.metodo, comprobante: p.comprobante || null, estado: p.manual ? 'confirmada' : 'pendiente',
          saldo_pagado: false, origen: p.manual ? 'manual' : 'web', notas: p.notas || '', created_at: new Date().toISOString(),
        };
        fresh.reservas.push(r); mem = fresh; write();
        return { id: r.id, codigo: r.codigo, total: r.total, abono: r.abono };
      },
      /* ---- panel ---- */
      async sesion() { return { email: 'demo@yaquedo.web', demo: true }; },
      async entrar() { return true; }, async salir() { },
      async reservas(desde, hasta) { return db().reservas.filter(r => r.fecha >= desde && r.fecha <= hasta).map(r => ({ ...r })); },
      async actualizarReserva(id, cambios) {
        mem = null; const d = db(); const r = d.reservas.find(x => x.id === id);
        if (cambios.estado && ['pendiente', 'confirmada', 'completada'].includes(cambios.estado) && ['rechazada', 'cancelada'].includes(r.estado)) {
          const choca = d.reservas.some(o => o.id !== id && o.cancha_id === r.cancha_id && o.fecha === r.fecha && !['rechazada', 'cancelada'].includes(o.estado)
            && o.hora_inicio < r.hora_inicio + r.duracion && r.hora_inicio < o.hora_inicio + o.duracion);
          if (choca) throw new Error('Ese horario ya lo tomó otra reserva.');
        }
        Object.assign(r, cambios); write(); return { ...r };
      },
      async urlComprobante(path) { return path === 'demo' || !path ? demoProof : path; },
      async guardarNegocio(cambios) { mem = null; const d = db(); Object.assign(d.neg, cambios); write(); return d.neg; },
      async todasLasCanchas() { return db().canchas.slice().sort((a, b) => a.orden - b.orden); },
      async guardarCancha(c) {
        mem = null; const d = db();
        if (c.id) Object.assign(d.canchas.find(x => x.id === c.id), c);
        else d.canchas.push({ ...c, id: 'c' + Date.now(), negocio_id: 'demo', foto_url: '', orden: d.canchas.length + 1 });
        write();
      },
      alNuevaReserva(fn) { oyentes.push(fn); },
      reiniciar() { localStorage.removeItem(KEY); mem = null; },
    };
  }

  /* ---------------- MODO SUPABASE ---------------- */
  function SupaStore() {
    const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { persistSession: true } });
    let negCache = null;
    const ok = ({ data, error }) => { if (error) throw new Error(traducir(error.message)); return data; };
    const traducir = m => /Invalid login/i.test(m) ? 'Correo o contraseña incorrectos.' : /Failed to fetch|NetworkError/i.test(m) ? 'Sin conexión. Revisa tu internet.' : m;

    return {
      modo: 'supabase', sb,
      async negocio() {
        const n = ok(await sb.from('negocios').select('*').eq('slug', CFG.negocio).maybeSingle());
        if (!n) throw new Error('No encontramos este negocio.');
        negCache = n;
        const canchas = ok(await sb.from('canchas').select('*').eq('negocio_id', n.id).eq('activa', true).order('orden'));
        return { negocio: n, canchas };
      },
      async ocupados(negId, desde, hasta) { return ok(await sb.rpc('horarios_ocupados', { p_negocio: negId, p_desde: desde, p_hasta: hasta })); },
      async subirComprobante(file) {
        const f = await U.comprimir(file);
        const ext = (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'jpg';
        const path = CFG.negocio + '/' + U.hoy() + '/' + (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2)) + '.' + ext;
        ok(await sb.storage.from('comprobantes').upload(path, f, { contentType: f.type || 'image/jpeg', upsert: false }));
        return path;
      },
      async crearReserva(p) {
        if (p.manual) {
          const n = negCache || (await this.negocio()).negocio;
          const c = ok(await sb.from('canchas').select('*').eq('id', p.cancha_id).single());
          const total = U.total(n, c, p.fecha, p.hora_inicio, p.duracion);
          const r = await sb.from('reservas').insert({
            negocio_id: n.id, cancha_id: p.cancha_id, fecha: p.fecha, hora_inicio: p.hora_inicio, duracion: p.duracion,
            cliente_nombre: p.nombre, cliente_telefono: p.telefono, total, abono: p.abono || 0, metodo_pago: p.metodo,
            estado: 'confirmada', origen: 'manual', notas: p.notas || '',
          }).select().single();
          if (r.error && /sin_cruces|exclusion/i.test(r.error.message)) throw new Error('Ese horario ya está ocupado.');
          return ok(r);
        }
        return ok(await sb.rpc('crear_reserva', {
          p_cancha: p.cancha_id, p_fecha: p.fecha, p_hora: p.hora_inicio, p_duracion: p.duracion,
          p_nombre: p.nombre, p_telefono: p.telefono, p_metodo: p.metodo, p_comprobante: p.comprobante,
        }));
      },
      async sesion() { const { data } = await sb.auth.getSession(); return data.session ? { email: data.session.user.email } : null; },
      async entrar(email, clave) { ok(await sb.auth.signInWithPassword({ email, password: clave })); return true; },
      async recuperar(email) { ok(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.href.split('#')[0] })); },
      async cambiarClave(clave) { ok(await sb.auth.updateUser({ password: clave })); },
      async salir() { await sb.auth.signOut(); },
      async reservas(desde, hasta) {
        const n = negCache || (await this.negocio()).negocio;
        return ok(await sb.from('reservas').select('*').eq('negocio_id', n.id).gte('fecha', desde).lte('fecha', hasta).order('fecha').order('hora_inicio'));
      },
      async actualizarReserva(id, cambios) {
        const r = await sb.from('reservas').update(cambios).eq('id', id).select().single();
        if (r.error && /sin_cruces|exclusion/i.test(r.error.message)) throw new Error('Ese horario ya lo tomó otra reserva.');
        return ok(r);
      },
      async urlComprobante(path) {
        if (!path) return null;
        return ok(await sb.storage.from('comprobantes').createSignedUrl(path, 600)).signedUrl;
      },
      async guardarNegocio(cambios) {
        const n = negCache || (await this.negocio()).negocio;
        negCache = ok(await sb.from('negocios').update(cambios).eq('id', n.id).select().single()); return negCache;
      },
      async todasLasCanchas() {
        const n = negCache || (await this.negocio()).negocio;
        return ok(await sb.from('canchas').select('*').eq('negocio_id', n.id).order('orden'));
      },
      async guardarCancha(c) {
        const n = negCache || (await this.negocio()).negocio;
        if (c.id) { const { id, ...resto } = c; ok(await sb.from('canchas').update(resto).eq('id', id)); }
        else ok(await sb.from('canchas').insert({ ...c, negocio_id: n.id, orden: 99 }));
      },
      alNuevaReserva(fn) {
        const engancha = async () => {
          const n = negCache || (await this.negocio()).negocio;
          sb.channel('reservas-' + n.id)
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'reservas', filter: 'negocio_id=eq.' + n.id },
              p => fn([p.new], false))
            .subscribe();
        };
        engancha();
      },
    };
  }

  function cargarScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('No cargó ' + src)); document.head.appendChild(s); });
  }

  window.YQDatos = {
    U,
    async iniciar() {
      if (CFG.supabaseUrl && CFG.supabaseKey) {
        await cargarScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js');
        return SupaStore();
      }
      return DemoStore();
    },
  };
})();
