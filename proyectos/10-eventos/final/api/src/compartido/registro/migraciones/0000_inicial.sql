CREATE SCHEMA IF NOT EXISTS "registro";
--> statement-breakpoint
CREATE TABLE "registro"."eventos" (
	"numero" bigserial PRIMARY KEY NOT NULL,
	"origen" text NOT NULL,
	"causa" text,
	"evento" jsonb NOT NULL,
	"registrado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "eventos_origen_unique" UNIQUE("origen")
);
--> statement-breakpoint
CREATE TABLE "registro"."posiciones" (
	"nombre" text PRIMARY KEY NOT NULL,
	"numero" bigint NOT NULL
);
