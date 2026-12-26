# Base de datos (Supabase)

Proyecto Supabase: `chbtejzilpvakdjevxnw`.

| Archivo | Qué es |
| --- | --- |
| `setup.sql` | Esquema histórico de la tabla `photos` y del bucket `wedding-photos` (galerías). No cambia con estas migraciones. |
| `migrations/001_invitaciones.sql` | Tabla `invitaciones`: columnas, restricciones, índices, triggers, RLS y la función `expirar_invitaciones()`. |
| `migrations/002_seed_invitaciones.sql` | Carga las 3 invitaciones de cliente que hoy viven en el código. |
| `migrations/003_disenos_chocolatada_conejito.sql` | Agrega `chocolatada` y `conejito` al CHECK de `diseno`. |
| `migrations/004_cron_expiracion.sql` | Activa pg_cron y programa `expirar_invitaciones()` todos los días a las 10:00 UTC (5:00 a.m. Lima). |

Todas las migraciones son idempotentes: se pueden volver a correr sin error y sin duplicar filas ni jobs.

## Qué hace cada migración

### 001_invitaciones.sql

Crea `public.invitaciones`, una fila por invitación de cliente. La URL pública es `/<diseno>/<slug>`.

- **Identidad**: `id` (uuid), `slug` y `diseno`. La pareja `(diseno, slug)` es única, pero el `slug` solo no lo es: `israel-y-marisol` existe a la vez en Qori, Chosas, Oliva, Playa, etc. El slug solo admite minúsculas, números y guiones (`emilia`, `israel-y-marisol`).
- **Diseños permitidos** (CHECK): `qori`, `chosas`, `playa`, `oliva`, `tortuga-tropical`, `cabo-azul`, `kpop-guerreras`, y desde `003_disenos_chocolatada_conejito.sql` también `chocolatada` y `conejito` (correrla en el SQL Editor). Para agregar uno hay que cambiar la restricción `invitaciones_diseno_check` en una migración nueva y sumarlo a `DISENOS_VALIDOS` en `app/admin/edicionInvitacion.ts`.
- **Ciclo de vida**: `estado` es `activa` (default), `expirada` o `borrada` (CHECK).
  - `fecha_evento` es obligatoria.
  - `fecha_expiracion` se calcula sola como `fecha_evento + 3 días` si se deja vacía. Si se mueve la fecha del evento y la expiración era la automática, se recalcula. Si se había fijado a mano, se respeta.
  - `expirada_en` la pone un trigger cuando la fila pasa a `expirada`, y se limpia si vuelve a `activa`.
  - `archivada_manual` sirve para marcar que se archivó a mano antes de tiempo. Para archivar: `estado = 'expirada'` y `archivada_manual = true`. Reactivar la pone en `false`.
- **Textos editables**: `nombre_1`, `nombre_2` (null en cumpleaños), `titulo`, `fecha_texto`, `hora_texto`, `lugar_nombre`, `lugar_direccion`, `lugar_lat`, `lugar_lng`, `whatsapp` (solo dígitos con código de país, p. ej. `51993092110`), `mensaje_whatsapp`, `rsvp_fecha_limite`.
- **`datos_extra`** (jsonb, siempre un objeto): lo propio de cada diseño, como itinerario, colores de vestimenta, citas, rutas de fotos y música.
- **Índices**: único en `(diseno, slug)`, y simples en `estado`, `fecha_expiracion` y `expirada_en`.
- **Triggers**: `set_updated_at()` actualiza `updated_at` en cada UPDATE. `invitaciones_derivados()` calcula `fecha_expiracion` y `expirada_en`.
- **RLS y permisos**: ver más abajo.
- **`expirar_invitaciones()`**: ver más abajo.

### 002_seed_invitaciones.sql

Inserta las invitaciones de cliente que hoy existen en código, con los datos tal cual están en los componentes:

| Diseño | Slug | Evento (hora Perú) | Fuente |
| --- | --- | --- | --- |
| `qori` | `israel-y-marisol` | 12 sep 2026, 4:00 PM, Plaza de Armas del Cusco | `app/components/qori/InvitationQori.tsx` |
| `chosas` | `israel-y-marisol` | 12 sep 2026, 4:00 PM, Av. Circunvalación Norte 402, Huaral | `app/components/chosas/InvitationChosas.tsx` |
| `kpop-guerreras` | `emilia` | 27 nov 2026, 4:00 PM, frente a Women Care, Huaral | `app/components/kpop-guerreras/InvitationKpop.tsx` |

`mensaje_whatsapp` guarda una plantilla, porque el componente completa el texto con lo que escribe el invitado. Los marcadores son `{nombre}`, `{personas}` (texto del tipo "asistiremos 3 personas") y `{linea}` (solo Chosas, y solo si el invitado escribe algo). El texto para "no asistiré" va en `datos_extra.mensaje_no_asiste`.

Si `(diseno, slug)` ya existe, el INSERT no hace nada (`on conflict do nothing`). Para recargar una fila, primero hay que borrarla.

## Cómo correrlas

1. Entrar a <https://supabase.com/dashboard/project/chbtejzilpvakdjevxnw>.
2. Menú izquierdo: **SQL Editor** → **New query**.
3. Abrir `supabase/migrations/001_invitaciones.sql`, copiar todo el contenido, pegarlo y pulsar **Run**. Debe terminar con "Success. No rows returned".
4. Nueva query: pegar `supabase/migrations/002_seed_invitaciones.sql` completo y pulsar **Run**. Debe responder "Success" (3 filas insertadas la primera vez y 0 después).
5. Comprobar en **Table Editor** → `invitaciones` que estén las 3 filas, o correr:

   ```sql
   select diseno, slug, estado, fecha_evento, fecha_expiracion
   from public.invitaciones
   order by fecha_evento;
   ```

El orden importa: la 002 necesita la tabla que crea la 001.

## Usuarios del panel (Supabase Auth)

No hay tabla de administradores: el panel usará **Supabase Auth** (`auth.users`). Como la política deja escribir a cualquier usuario autenticado, antes de crear el panel hay que hacer dos cosas:

1. **Authentication → Sign In / Providers → Email**: desactivar **"Allow new users to sign up"**. Si queda activado, cualquiera puede registrarse por la API y obtiene permiso de escritura.
2. **Authentication → Users → Add user**: crear a mano solo las cuentas del negocio.

## Probar `expirar_invitaciones()`

La función hace dos pasos en una sola llamada y devuelve cuántas filas cambió en cada uno:

1. Las filas `activa` cuya `fecha_expiracion` ya pasó pasan a `expirada` (y se les marca `expirada_en = now()`).
2. Las filas `expirada` cuyo `expirada_en` tiene más de 30 días pasan a `borrada`.

Una fila que expira en una corrida nunca pasa a `borrada` en esa misma corrida: primero hay que esperar los 30 días. `borrada` es un borrado lógico: la fila se queda para el historial y el público deja de verla. Los archivos de Storage se limpian aparte.

Para correrla a mano en el SQL Editor:

```sql
select * from public.expirar_invitaciones();
-- expiradas | borradas
```

Qué esperar con el seed recién cargado:

- **Qori y Chosas** (12 sep 2026) expiraron el 15 sep, así que la primera corrida las pasa a `expirada`.
- **Emilia** (27 nov 2026) expira el **30 nov 2026 a las 4:00 PM (hora de Perú)**. Si se corre antes de esa hora, sigue `activa`, y después pasa a `expirada`.

Para probar el paso a `borrada` sin esperar 30 días, se puede simular con una fila y luego volver atrás:

```sql
update public.invitaciones
   set expirada_en = now() - interval '31 days'
 where diseno = 'qori' and slug = 'israel-y-marisol';

select * from public.expirar_invitaciones();   -- borradas = 1

-- Volver atrás (reactivar y dejar que expire de nuevo):
update public.invitaciones
   set estado = 'activa'
 where diseno = 'qori' and slug = 'israel-y-marisol';
```

Desde la migración 004 corre sola una vez al día con pg_cron: ver "Expiración automática (pg_cron)" más abajo.

## Expiración automática (pg_cron)

`migrations/004_cron_expiracion.sql` programa `expirar_invitaciones()` para que corra sola **todos los días a las 10:00 UTC, que son las 5:00 a.m. en Lima** (Perú es UTC-5 todo el año). El job se llama `expirar-invitaciones` y corre con el rol `postgres`, el que lo programa desde el SQL Editor y dueño de la función.

**Antes de correrla**: en la primera corrida del cron (la mañana siguiente), toda invitación `activa` con la fecha de expiración vencida pasa a `expirada`. Al 26 dic 2026 eso incluye las 3 del seed. Si alguna debe seguir visible, primero cámbiale la fecha de expiración desde el panel (`/admin` → Editar).

### Cómo correrla

1. **SQL Editor** → **New query** → pegar `supabase/migrations/004_cron_expiracion.sql` completo → **Run**. Debe responder con una fila con el número del job (`schedule` = 1, 2...).
2. Si da error en `create extension` (por ejemplo, de permisos), activar la extensión desde el dashboard, en **Database → Extensions**: buscar **pg_cron** y encenderla (o **Integrations → Cron → Enable**). Después volver a correr el archivo completo: el `create extension if not exists` ya no hace nada y sigue con el resto.

### Verificar que el job quedó programado

```sql
select jobid, jobname, schedule, command, username, active
from cron.job
where jobname = 'expirar-invitaciones';
```

Debe salir una sola fila con `schedule = '0 10 * * *'`, `username = 'postgres'` y `active = true`.

### Ver el historial de corridas

```sql
select d.start_time, d.end_time, d.status, d.return_message
from cron.job_run_details d
join cron.job j on j.jobid = d.jobid
where j.jobname = 'expirar-invitaciones'
order by d.start_time desc
limit 20;
```

`status = 'succeeded'` significa que corrió bien. Si dice `failed`, el motivo está en `return_message`. Las horas están en UTC: una corrida a las `10:00:00+00` son las 5:00 a.m. en Lima. El historial no muestra cuántas filas cambió cada corrida: para eso mirar los estados en la tabla. Hasta que pase la primera corrida (la mañana siguiente), esta consulta no devuelve nada.

### Correrla una vez a mano para probar

No hace falta esperar al cron:

```sql
select * from public.expirar_invitaciones();
-- expiradas | borradas
```

Hace exactamente lo mismo que hará el cron cada día. Para ver el resultado:

```sql
select diseno, slug, estado, fecha_expiracion, expirada_en
from public.invitaciones
order by fecha_evento desc;
```

### Desprogramar el job

```sql
select cron.unschedule('expirar-invitaciones');
```

La función y las invitaciones no cambian: solo deja de correr sola. Para volver a programarla, correr de nuevo la 004.

### Cambiar el horario

Volver a correr la 004 con otro horario en `cron.schedule` (formato cron, en UTC), o:

```sql
select cron.alter_job(
  (select jobid from cron.job where jobname = 'expirar-invitaciones'),
  schedule := '0 11 * * *'   -- 6:00 a.m. Lima
);
```

## Políticas RLS y permisos

RLS está activado en `invitaciones`. Los roles son los de Supabase: `anon` es la API sin login (la anon key) y `authenticated` es un usuario con sesión de Supabase Auth.

| Política | Rol | Operación | Permite |
| --- | --- | --- | --- |
| Publico lee invitaciones activas | anon | SELECT | filas con `estado = 'activa'` |
| Publico lee invitaciones expiradas | anon | SELECT | filas con `estado = 'expirada'` (para mostrar "ya no disponible") |
| Autenticados leen todas | authenticated | SELECT | todas, incluidas las `borrada` |
| Autenticados insertan | authenticated | INSERT | cualquier fila |
| Autenticados actualizan | authenticated | UPDATE | cualquier fila |
| Autenticados borran | authenticated | DELETE | cualquier fila |

- **Las `borrada` no son visibles para el público**: no hay ninguna política de `anon` que las cubra.
- **El público nunca escribe**. Además de no tener políticas de escritura, `anon` solo tiene permiso de tabla `SELECT`, así que aunque alguien desactivara RLS por error, igual no podría escribir.
- **`expirar_invitaciones()`** es `SECURITY DEFINER` (salta RLS para poder actualizar todo), por eso `anon` no puede ejecutarla por `/rest/v1/rpc`. Pueden ejecutarla `authenticated`, el SQL Editor y el cron de la 004 (rol `postgres`).
- La **service role key** salta RLS siempre (así funciona Supabase). Solo debe usarse en el servidor, nunca en el navegador.

## Verificación local

Antes de subirlas, las dos migraciones se probaron en PGlite (Postgres 16 en WASM) con los roles `anon` y `authenticated` simulados. Se comprobó que:

- ambas corren dos veces seguidas sin error;
- las restricciones rechazan diseños, estados y slugs inválidos y slugs duplicados en el mismo diseño;
- los triggers calculan bien `fecha_expiracion`, `expirada_en` y `updated_at`;
- los dos pasos de `expirar_invitaciones()` funcionan;
- `anon` no ve las `borrada`, no puede escribir y no puede ejecutar la función;
- `authenticated` ve y modifica todo.
