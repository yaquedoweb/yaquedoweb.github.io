-- =====================================================================
-- YaQuedó · Reservas de canchas
-- Base de datos para Supabase (plan gratis). Un solo proyecto sirve a
-- TODOS los clientes: cada negocio tiene su "slug" (ej. 'cancha-el-golazo').
--
-- Cómo usarlo: Supabase > SQL Editor > New query > pega todo > Run.
-- Se puede correr de nuevo sin dañar nada (usa "if not exists").
-- =====================================================================

create extension if not exists btree_gist;

-- ---------- Negocios (un registro por cliente de YaQuedó) -------------
create table if not exists public.negocios (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null check (slug ~ '^[a-z0-9-]{3,40}$'),
  nombre        text not null,
  tipo          text not null default 'Canchas sintéticas',
  descripcion   text not null default '',
  direccion     text not null default '',
  ciudad        text not null default 'Bogotá',
  whatsapp      text not null default '',            -- solo números con 57, ej. 573001234567
  instagram     text not null default '',
  hora_apertura int  not null default 8  check (hora_apertura between 0 and 23),
  hora_cierre   int  not null default 23 check (hora_cierre between 1 and 24),
  hora_noche    int  not null default 18 check (hora_noche between 0 and 24), -- desde esta hora aplica precio noche
  finde_noche   boolean not null default true,       -- sábado y domingo todo el día con precio noche
  abono_tipo    text not null default 'porcentaje' check (abono_tipo in ('porcentaje','fijo')),
  abono_valor   int  not null default 50 check (abono_valor >= 0),
  metodos_pago  jsonb not null default '[]',          -- [{"nombre":"Bre-B","dato":"@llave","titular":"..."}]
  politica      text not null default '',
  activo        boolean not null default true,
  created_at    timestamptz not null default now()
);

-- ---------- Canchas -----------------------------------------------------
create table if not exists public.canchas (
  id           uuid primary key default gen_random_uuid(),
  negocio_id   uuid not null references public.negocios(id) on delete cascade,
  nombre       text not null,
  tipo         text not null default 'Fútbol 5',
  descripcion  text not null default '',
  foto_url     text not null default '',
  precio_hora  int  not null check (precio_hora >= 0),
  precio_noche int  not null check (precio_noche >= 0),
  activa       boolean not null default true,
  orden        int  not null default 0,
  created_at   timestamptz not null default now()
);
create index if not exists canchas_negocio on public.canchas(negocio_id);

-- ---------- Dueños (qué usuario administra qué negocio) ---------------
create table if not exists public.duenos (
  user_id    uuid not null references auth.users(id) on delete cascade,
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  primary key (user_id, negocio_id)
);

-- ---------- Reservas ----------------------------------------------------
create table if not exists public.reservas (
  id               uuid primary key default gen_random_uuid(),
  codigo           text unique not null default upper(substr(md5(random()::text), 1, 6)),
  negocio_id       uuid not null references public.negocios(id) on delete cascade,
  cancha_id        uuid not null references public.canchas(id) on delete restrict,
  fecha            date not null,
  hora_inicio      int  not null check (hora_inicio between 0 and 23),
  duracion         int  not null default 1 check (duracion between 1 and 4),
  cliente_nombre   text not null,
  cliente_telefono text not null,
  total            int  not null default 0,
  abono            int  not null default 0,
  metodo_pago      text not null default '',
  comprobante      text,                              -- ruta del archivo en el bucket "comprobantes"
  estado           text not null default 'pendiente'
                   check (estado in ('pendiente','confirmada','completada','rechazada','cancelada')),
  saldo_pagado     boolean not null default false,
  origen           text not null default 'web' check (origen in ('web','manual')),
  notas            text not null default '',
  created_at       timestamptz not null default now(),
  -- Nunca dos reservas activas que se crucen en la misma cancha:
  constraint sin_cruces exclude using gist (
    cancha_id with =, fecha with =,
    int4range(hora_inicio, hora_inicio + duracion) with &&
  ) where (estado in ('pendiente','confirmada','completada'))
);
create index if not exists reservas_negocio_fecha on public.reservas(negocio_id, fecha);

-- ---------- ¿El usuario que entró es dueño de este negocio? -----------
create or replace function public.es_dueno(p_negocio uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.duenos where user_id = auth.uid() and negocio_id = p_negocio);
$$;

-- ---------- Seguridad por filas (RLS) -----------------------------------
alter table public.negocios enable row level security;
alter table public.canchas  enable row level security;
alter table public.duenos   enable row level security;
alter table public.reservas enable row level security;

drop policy if exists "negocios publicos" on public.negocios;
create policy "negocios publicos" on public.negocios for select using (activo or public.es_dueno(id));
drop policy if exists "dueno edita negocio" on public.negocios;
create policy "dueno edita negocio" on public.negocios for update to authenticated
  using (public.es_dueno(id)) with check (public.es_dueno(id));

drop policy if exists "canchas publicas" on public.canchas;
create policy "canchas publicas" on public.canchas for select using (activa or public.es_dueno(negocio_id));
drop policy if exists "dueno maneja canchas" on public.canchas;
create policy "dueno maneja canchas" on public.canchas for all to authenticated
  using (public.es_dueno(negocio_id)) with check (public.es_dueno(negocio_id));

drop policy if exists "ver mis negocios" on public.duenos;
create policy "ver mis negocios" on public.duenos for select to authenticated using (user_id = auth.uid());

-- Los clientes NO leen reservas (tienen nombres y celulares). Solo el dueño.
drop policy if exists "dueno maneja reservas" on public.reservas;
create policy "dueno maneja reservas" on public.reservas for all to authenticated
  using (public.es_dueno(negocio_id)) with check (public.es_dueno(negocio_id));

-- ---------- Horarios ocupados (público, sin datos personales) ----------
create or replace function public.horarios_ocupados(p_negocio uuid, p_desde date, p_hasta date)
returns table(cancha_id uuid, fecha date, hora_inicio int, duracion int)
language sql stable security definer set search_path = public as $$
  select r.cancha_id, r.fecha, r.hora_inicio, r.duracion
  from public.reservas r
  where r.negocio_id = p_negocio
    and r.fecha between p_desde and least(p_hasta, p_desde + 62)
    and r.estado in ('pendiente','confirmada','completada');
$$;

-- ---------- Crear reserva desde la página pública ----------------------
-- El precio y el abono se calculan AQUÍ (en el servidor), no en el navegador.
create or replace function public.crear_reserva(
  p_cancha uuid, p_fecha date, p_hora int, p_duracion int,
  p_nombre text, p_telefono text, p_metodo text, p_comprobante text)
returns json language plpgsql security definer set search_path = public as $$
declare
  c public.canchas; n public.negocios; r public.reservas;
  v_total int := 0; v_abono int; h int;
  ahora timestamp := now() at time zone 'America/Bogota';
begin
  select * into c from public.canchas where id = p_cancha and activa;
  if not found then raise exception 'Esa cancha no está disponible'; end if;
  select * into n from public.negocios where id = c.negocio_id and activo;
  if not found then raise exception 'Este negocio no está recibiendo reservas'; end if;
  if p_duracion is null or p_duracion not between 1 and 4 then raise exception 'Duración no válida'; end if;
  if p_fecha < ahora::date or p_fecha > ahora::date + 60
     or (p_fecha = ahora::date and p_hora <= extract(hour from ahora)) then
    raise exception 'Ese horario ya pasó';
  end if;
  if p_hora < n.hora_apertura or p_hora + p_duracion > n.hora_cierre then
    raise exception 'Ese horario está fuera de la hora de atención';
  end if;
  if length(trim(coalesce(p_nombre,''))) < 2 or length(regexp_replace(coalesce(p_telefono,''), '\D', '', 'g')) < 7 then
    raise exception 'Revisa tu nombre y tu celular';
  end if;

  for h in p_hora .. p_hora + p_duracion - 1 loop
    v_total := v_total + case when h >= n.hora_noche or (n.finde_noche and extract(isodow from p_fecha) >= 6)
                              then c.precio_noche else c.precio_hora end;
  end loop;
  v_abono := case when n.abono_tipo = 'porcentaje'
                  then least(v_total, (ceil(v_total * n.abono_valor / 100.0 / 1000) * 1000)::int)
                  else least(n.abono_valor, v_total) end;

  if v_abono > 0 and (p_comprobante is null or p_comprobante not like n.slug || '/%') then
    raise exception 'Falta el comprobante del abono';
  end if;

  insert into public.reservas(negocio_id, cancha_id, fecha, hora_inicio, duracion, cliente_nombre,
                              cliente_telefono, total, abono, metodo_pago, comprobante)
  values (n.id, c.id, p_fecha, p_hora, p_duracion, left(trim(p_nombre), 80),
          left(trim(p_telefono), 20), v_total, v_abono, left(coalesce(p_metodo,''), 40), p_comprobante)
  returning * into r;

  return json_build_object('id', r.id, 'codigo', r.codigo, 'total', r.total, 'abono', r.abono);
exception when exclusion_violation then
  raise exception 'Alguien acaba de reservar ese horario. Elige otro, porfa.';
end $$;

revoke all on function public.crear_reserva(uuid,date,int,int,text,text,text,text) from public;
grant execute on function public.crear_reserva(uuid,date,int,int,text,text,text,text) to anon, authenticated;
grant execute on function public.horarios_ocupados(uuid,date,date) to anon, authenticated;

-- ---------- Comprobantes (fotos del pago) ------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('comprobantes', 'comprobantes', false, 5242880,
        array['image/jpeg','image/png','image/webp','image/heic','application/pdf'])
on conflict (id) do nothing;

drop policy if exists "clientes suben comprobante" on storage.objects;
create policy "clientes suben comprobante" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'comprobantes'
              and (storage.foldername(name))[1] in (select slug from public.negocios where activo));

drop policy if exists "dueno ve comprobantes" on storage.objects;
create policy "dueno ve comprobantes" on storage.objects for select to authenticated
  using (bucket_id = 'comprobantes' and exists (
    select 1 from public.negocios ng join public.duenos d on d.negocio_id = ng.id
    where ng.slug = (storage.foldername(name))[1] and d.user_id = auth.uid()));

-- ---------- Avisos en vivo al panel del dueño --------------------------
do $$ begin
  alter publication supabase_realtime add table public.reservas;
exception when duplicate_object then null; end $$;
