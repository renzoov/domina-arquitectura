CREATE SCHEMA IF NOT EXISTS "reparto";
--> statement-breakpoint
CREATE TABLE "reparto"."entregas" (
	"pedido_id" uuid PRIMARY KEY NOT NULL,
	"restaurante_id" uuid NOT NULL,
	"cliente_id" uuid NOT NULL,
	"origen" jsonb NOT NULL,
	"destino" jsonb NOT NULL,
	"repartidor_id" uuid,
	"completada_en" timestamp with time zone,
	"creada_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reparto"."outbox" (
	"id" serial PRIMARY KEY NOT NULL,
	"mensaje" jsonb NOT NULL,
	"causa" text,
	"profundidad" integer DEFAULT 0 NOT NULL,
	"intentos" integer DEFAULT 0 NOT NULL,
	"ultimo_error" text,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"publicado_en" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "reparto"."repartidores" (
	"id" uuid PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"latitud" double precision NOT NULL,
	"longitud" double precision NOT NULL,
	"libre" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
ALTER TABLE "reparto"."entregas" ADD CONSTRAINT "entregas_repartidor_id_repartidores_id_fk" FOREIGN KEY ("repartidor_id") REFERENCES "reparto"."repartidores"("id") ON DELETE no action ON UPDATE no action;