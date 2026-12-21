CREATE SCHEMA IF NOT EXISTS "cocina";
--> statement-breakpoint
CREATE TABLE "cocina"."comandas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"numero" serial NOT NULL,
	"pedido_id" uuid NOT NULL,
	"restaurante_id" uuid NOT NULL,
	"encargo" jsonb NOT NULL,
	"estado" text DEFAULT 'pendiente' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "comandas_pedido_id_unique" UNIQUE("pedido_id")
);
--> statement-breakpoint
CREATE TABLE "cocina"."inbox" (
	"consumidor" text NOT NULL,
	"mensaje_id" text NOT NULL,
	"recibido_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "inbox_consumidor_mensaje_id_pk" PRIMARY KEY("consumidor","mensaje_id")
);
--> statement-breakpoint
CREATE TABLE "cocina"."outbox" (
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
CREATE TABLE "cocina"."por_preparar" (
	"pedido_id" uuid PRIMARY KEY NOT NULL,
	"encargo" jsonb,
	"pagado" boolean DEFAULT false NOT NULL,
	"cancelado" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cocina"."filas_de_cocina" (
	"comanda_id" uuid PRIMARY KEY NOT NULL,
	"pedido_id" uuid NOT NULL,
	"codigo" text NOT NULL,
	"restaurante_id" uuid NOT NULL,
	"platos" text[] NOT NULL,
	"notas" text,
	"estado" text NOT NULL,
	"recibida_en" timestamp with time zone NOT NULL,
	"repartidor" text
);
--> statement-breakpoint
CREATE INDEX "filas_cocina_por_restaurante" ON "cocina"."filas_de_cocina" USING btree ("restaurante_id","estado");--> statement-breakpoint
CREATE INDEX "filas_cocina_por_pedido" ON "cocina"."filas_de_cocina" USING btree ("pedido_id");