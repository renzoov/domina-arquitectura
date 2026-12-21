-- Se ejecuta una vez, cuando se crea la base.
create role replicador with replication login password 'replicador';
create extension if not exists pg_stat_statements;
