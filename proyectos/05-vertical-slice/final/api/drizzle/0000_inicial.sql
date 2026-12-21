CREATE TABLE "cupones" (
	"codigo" text PRIMARY KEY NOT NULL,
	"descuento_centavos" integer NOT NULL,
	"minimo_centavos" integer NOT NULL,
	"vale_hasta" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lineas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pedido_id" uuid NOT NULL,
	"plato_id" uuid NOT NULL,
	"nombre" text NOT NULL,
	"precio_centavos" integer NOT NULL,
	"cantidad" integer NOT NULL,
	CONSTRAINT "cantidad_positiva" CHECK ("lineas"."cantidad" > 0)
);
--> statement-breakpoint
CREATE TABLE "pedidos" (
	"id" uuid PRIMARY KEY NOT NULL,
	"cliente_id" uuid NOT NULL,
	"restaurante_id" uuid NOT NULL,
	"estado" text NOT NULL,
	"subtotal_centavos" integer NOT NULL,
	"envio_centavos" integer NOT NULL,
	"descuento_centavos" integer DEFAULT 0 NOT NULL,
	"total_centavos" integer NOT NULL,
	"destino_latitud" double precision NOT NULL,
	"destino_longitud" double precision NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "platos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"restaurante_id" uuid NOT NULL,
	"nombre" text NOT NULL,
	"precio_centavos" integer NOT NULL,
	CONSTRAINT "precio_no_negativo" CHECK ("platos"."precio_centavos" >= 0)
);
--> statement-breakpoint
CREATE TABLE "restaurantes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nombre" text NOT NULL,
	"abre" integer NOT NULL,
	"cierra" integer NOT NULL,
	"minimo_centavos" integer NOT NULL,
	"latitud" double precision NOT NULL,
	"longitud" double precision NOT NULL,
	"minutos_de_preparacion" integer NOT NULL,
	"tarifa_por_km_centavos" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "usos_de_cupon" (
	"codigo" text NOT NULL,
	"cliente_id" uuid NOT NULL,
	"pedido_id" uuid NOT NULL,
	"usado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usos_de_cupon_codigo_cliente_id_pk" PRIMARY KEY("codigo","cliente_id")
);
--> statement-breakpoint
ALTER TABLE "lineas" ADD CONSTRAINT "lineas_pedido_id_pedidos_id_fk" FOREIGN KEY ("pedido_id") REFERENCES "public"."pedidos"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_restaurante_id_restaurantes_id_fk" FOREIGN KEY ("restaurante_id") REFERENCES "public"."restaurantes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "platos" ADD CONSTRAINT "platos_restaurante_id_restaurantes_id_fk" FOREIGN KEY ("restaurante_id") REFERENCES "public"."restaurantes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usos_de_cupon" ADD CONSTRAINT "usos_de_cupon_codigo_cupones_codigo_fk" FOREIGN KEY ("codigo") REFERENCES "public"."cupones"("codigo") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usos_de_cupon" ADD CONSTRAINT "usos_de_cupon_pedido_id_pedidos_id_fk" FOREIGN KEY ("pedido_id") REFERENCES "public"."pedidos"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pedidos_por_cliente" ON "pedidos" USING btree ("cliente_id","creado_en" DESC NULLS LAST);