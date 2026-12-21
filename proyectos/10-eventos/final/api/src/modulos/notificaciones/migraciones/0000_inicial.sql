CREATE SCHEMA IF NOT EXISTS "notificaciones";
--> statement-breakpoint
CREATE TABLE "notificaciones"."clientes" (
	"pedido_id" uuid PRIMARY KEY NOT NULL,
	"cliente_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notificaciones"."enviados" (
	"clave" text PRIMARY KEY NOT NULL,
	"enviado_en" timestamp with time zone DEFAULT now() NOT NULL
);
