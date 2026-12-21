CREATE SCHEMA IF NOT EXISTS "notificaciones";
--> statement-breakpoint
CREATE TABLE "notificaciones"."enviados" (
	"clave" text PRIMARY KEY NOT NULL,
	"enviado_en" timestamp with time zone DEFAULT now() NOT NULL
);
