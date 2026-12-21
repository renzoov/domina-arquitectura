CREATE SCHEMA IF NOT EXISTS "menu";
--> statement-breakpoint
CREATE TABLE "menu"."platos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"restaurante_id" uuid NOT NULL,
	"nombre" text NOT NULL,
	"precio_centavos" integer NOT NULL,
	"disponible" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "menu"."restaurantes" (
	"id" uuid PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"zona" text NOT NULL,
	"franjas" jsonb NOT NULL,
	"minimo_centavos" integer NOT NULL,
	"tarifa_por_km_centavos" integer NOT NULL,
	"latitud" double precision NOT NULL,
	"longitud" double precision NOT NULL,
	"version_de_la_carta" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "menu"."platos" ADD CONSTRAINT "platos_restaurante_id_restaurantes_id_fk" FOREIGN KEY ("restaurante_id") REFERENCES "menu"."restaurantes"("id") ON DELETE no action ON UPDATE no action;