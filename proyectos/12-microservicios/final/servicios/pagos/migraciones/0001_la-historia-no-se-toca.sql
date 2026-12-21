-- La historia solo crece. Vale para todos, también para quien se conecte a mano y para el dueño de la tabla.
create function pagos.la_historia_no_se_toca() returns trigger language plpgsql as $$
begin
  raise exception 'pagos.eventos solo admite agregar: % no está permitido', tg_op;
end $$;
--> statement-breakpoint
create trigger solo_agregar before update or delete or truncate on pagos.eventos
  for each statement execute function pagos.la_historia_no_se_toca();
