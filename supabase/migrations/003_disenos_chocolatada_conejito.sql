-- 003 · Permitir los diseños chocolatada y conejito en invitaciones.diseno
--
-- La restricción de 001 solo admitía los 7 diseños que existían el 29 nov
-- 2026. El panel (/admin, formulario de edición) ofrece también chocolatada y
-- conejito; sin esta migración, guardar una invitación con uno de ellos da
-- error 23514 (el panel lo explica y pide correr este archivo).
--
-- Idempotente: se puede correr más de una vez. Correr en el SQL Editor.

alter table public.invitaciones
  drop constraint if exists invitaciones_diseno_check;

alter table public.invitaciones
  add constraint invitaciones_diseno_check check (diseno in (
    'qori', 'chosas', 'playa', 'oliva', 'tortuga-tropical', 'cabo-azul', 'kpop-guerreras',
    'chocolatada', 'conejito'
  ));
