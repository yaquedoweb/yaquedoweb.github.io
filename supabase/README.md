# Reservas YaQuedó · Cómo activar un cliente

Plantilla que YaQuedó le vende a una cancha (o complejo de canchas):

| Qué | Dónde | Para quién |
|---|---|---|
| Página de reservas | `canchas-demo/` | Los clientes de la cancha (link para Instagram) |
| Panel del dueño (se instala como app) | `canchas-demo/admin/` | El dueño |
| Código compartido | `app/` | Todos los clientes usan el mismo |
| Base de datos | `supabase/schema.sql` | Se corre una sola vez |

Sin configurar Supabase todo funciona en **modo demo** (datos de ejemplo guardados en el navegador). Sirve para mostrar y vender.

## Cómo funciona el abono
Bre-B, Nequi y Daviplata no tienen una forma gratis y sencilla de cobrar automático desde una página. Por eso:
1. El cliente elige cancha, día y hora.
2. La página le muestra la llave Bre-B / número Nequi / Daviplata del dueño (con botón copiar) y el valor del abono.
3. El cliente paga desde su app y sube el pantallazo.
4. El horario queda separado como "Por confirmar". Al dueño le suena el panel y también le puede llegar el WhatsApp del cliente.
5. El dueño mira el comprobante en su Nequi/banco y toca "Llegó el abono" (o "No llegó", y el horario se libera).

## Una sola vez: crear la base de datos (gratis)
1. Crea una cuenta en https://supabase.com y un proyecto nuevo (región: São Paulo o la más cercana).
2. En **SQL Editor** pega todo `supabase/schema.sql` y dale **Run**.
3. En **Project Settings > API** copia el **Project URL** y la **anon public key**. (La anon key es pública, se puede poner en la página. La `service_role` NUNCA se pone en la página ni en GitHub.)
4. En **Authentication > URL Configuration** pon como Site URL `https://yaquedoweb.github.io`.

Un solo proyecto de Supabase sirve para todos los clientes.

## Por cada cliente nuevo (unos 15 minutos)
1. Abre `supabase/nuevo-cliente.sql`, cambia los datos marcados (nombre, slug, WhatsApp, llaves de pago, canchas y precios) y córrelo en el SQL Editor.
2. En **Authentication > Users > Add user > Send invitation** pon el correo del dueño. Él mismo crea su contraseña.
3. Corre el pedacito final de `nuevo-cliente.sql` con ese correo para darle acceso a su panel.
4. Copia la carpeta `canchas-demo` con el nombre del cliente (ej. `cancha-el-golazo`).
5. En `index.html` y `admin/index.html` de esa carpeta llena `negocio`, `supabaseUrl` y `supabaseKey`.
6. Sube los cambios. Links:
   - Clientes: `https://yaquedoweb.github.io/cancha-el-golazo/`
   - Dueño: `https://yaquedoweb.github.io/cancha-el-golazo/admin/` (abrirlo en el celular y "Agregar a pantalla de inicio")

Después el dueño cambia precios, horarios, canchas y llaves de pago él mismo desde **Ajustes**.

## Avisos al dueño
- Con el panel abierto (o instalado y en segundo plano): suena, vibra y sale notificación del sistema al instante.
- Siempre: al terminar, el cliente tiene un botón "Avisar por WhatsApp" con el mensaje listo hacia el dueño.
- Pendiente para una fase 2: notificaciones push con el panel totalmente cerrado.

## Límites del plan gratis de Supabase
- 500 MB de base de datos y 1 GB de archivos: alcanza para miles de reservas y comprobantes.
- Si el proyecto pasa 7 días sin ningún uso, Supabase lo pausa (se reactiva con un clic). Con reservas entrando no pasa.
