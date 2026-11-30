-- =====================================================================
-- YaQuedó · Dar de alta un cliente nuevo (una cancha / complejo)
-- 1) Cambia los datos marcados con  <-- CAMBIA
-- 2) Supabase > SQL Editor > pega > Run
-- =====================================================================

with neg as (
  insert into public.negocios (slug, nombre, descripcion, direccion, whatsapp, instagram,
                               hora_apertura, hora_cierre, hora_noche, finde_noche,
                               abono_tipo, abono_valor, metodos_pago, politica)
  values (
    'cancha-el-golazo',                                   -- <-- CAMBIA (minúsculas y guiones; va en el link)
    'Canchas El Golazo',                                  -- <-- CAMBIA
    'Canchas sintéticas techadas con iluminación LED, parqueadero y cafetería.',
    'Cra 68 #12-34, Kennedy, Bogotá',                     -- <-- CAMBIA
    '573001234567',                                       -- <-- CAMBIA WhatsApp del dueño (57 + número)
    'canchaselgolazo',                                    -- <-- CAMBIA Instagram sin @
    7, 23,                                                -- abre a las 7 am, cierra a las 11 pm
    18, true,                                             -- precio noche desde 6 pm y todo el fin de semana
    'porcentaje', 50,                                     -- abono: 50 % (o 'fijo', 30000)
    '[
      {"nombre":"Bre-B","dato":"@elgolazo","titular":"Canchas El Golazo"},
      {"nombre":"Nequi","dato":"300 123 4567","titular":"Juan Pérez"},
      {"nombre":"Daviplata","dato":"300 123 4567","titular":"Juan Pérez"}
    ]'::jsonb,                                            -- <-- CAMBIA llaves y números del dueño
    'Puedes cambiar tu reserva hasta 6 horas antes. Si no llegas, el abono no se devuelve.'
  )
  returning id
)
insert into public.canchas (negocio_id, nombre, tipo, descripcion, precio_hora, precio_noche, orden)
select id, x.nombre, x.tipo, x.descripcion, x.dia, x.noche, x.orden from neg,
  (values
    ('Cancha 1', 'Fútbol 5', 'Techada · grama nueva',  80000, 110000, 1),   -- <-- CAMBIA
    ('Cancha 2', 'Fútbol 5', 'Techada',                80000, 110000, 2),
    ('Cancha 3', 'Fútbol 8', 'Al aire libre · grande', 140000, 180000, 3)
  ) as x(nombre, tipo, descripcion, dia, noche, orden);

-- =====================================================================
-- 3) Crea el usuario del dueño:
--    Supabase > Authentication > Users > Add user > "Send invitation"
--    con el correo del dueño. Le llega un correo para poner SU contraseña.
-- 4) Después corre esto para darle acceso a su panel:
-- =====================================================================
-- insert into public.duenos (user_id, negocio_id)
-- select u.id, n.id from auth.users u, public.negocios n
-- where u.email = 'dueno@correo.com'        -- <-- CAMBIA
--   and n.slug  = 'cancha-el-golazo';       -- <-- CAMBIA
