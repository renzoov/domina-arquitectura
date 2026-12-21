CREATE TABLE "outbox" (
	"id" serial PRIMARY KEY NOT NULL,
	"tipo" text NOT NULL,
	"datos" jsonb NOT NULL,
	"intentos" integer DEFAULT 0 NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"publicado_en" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "comandas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pedido_id" uuid NOT NULL,
	"restaurante_id" uuid NOT NULL,
	"platos" jsonb NOT NULL,
	"estado" text DEFAULT 'por_preparar' NOT NULL,
	"creada_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "comandas_pedido_id_unique" UNIQUE("pedido_id")
);
--> statement-breakpoint
CREATE TABLE "platos" (
	"id" uuid PRIMARY KEY NOT NULL,
	"restaurante_id" uuid NOT NULL,
	"nombre" text NOT NULL,
	"precio_centavos" integer NOT NULL,
	"agotado" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "restaurantes" (
	"id" uuid PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"zona" text NOT NULL,
	"franjas" jsonb NOT NULL,
	"minimo_centavos" integer NOT NULL,
	"tarifa_por_km_centavos" integer NOT NULL,
	"latitud" double precision NOT NULL,
	"longitud" double precision NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cobros" (
	"pedido_id" uuid PRIMARY KEY NOT NULL,
	"monto_centavos" integer NOT NULL,
	"estado" text DEFAULT 'pendiente' NOT NULL,
	"referencia" text
);
--> statement-breakpoint
CREATE TABLE "reembolsos" (
	"pedido_id" uuid PRIMARY KEY NOT NULL,
	"monto_centavos" integer NOT NULL,
	"estado" text DEFAULT 'pendiente' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cupones" (
	"codigo" text PRIMARY KEY NOT NULL,
	"fijo_centavos" integer,
	"porcentaje" integer,
	"minimo_centavos" integer NOT NULL,
	"vale_hasta" timestamp with time zone NOT NULL,
	"restaurantes" uuid[]
);
--> statement-breakpoint
CREATE TABLE "lineas" (
	"pedido_id" uuid NOT NULL,
	"plato_id" uuid NOT NULL,
	"nombre" text NOT NULL,
	"precio_centavos" integer NOT NULL,
	"cantidad" integer NOT NULL,
	CONSTRAINT "lineas_pedido_id_plato_id_pk" PRIMARY KEY("pedido_id","plato_id")
);
--> statement-breakpoint
CREATE TABLE "pedidos" (
	"id" uuid PRIMARY KEY NOT NULL,
	"cliente_id" uuid NOT NULL,
	"restaurante_id" uuid NOT NULL,
	"estado" text NOT NULL,
	"calle" text NOT NULL,
	"latitud" double precision NOT NULL,
	"longitud" double precision NOT NULL,
	"envio_centavos" integer NOT NULL,
	"descuento_centavos" integer NOT NULL,
	"total_centavos" integer NOT NULL,
	"pagado_centavos" integer NOT NULL,
	"cupon" text,
	"version" integer NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "usos_de_cupon" (
	"codigo" text NOT NULL,
	"cliente_id" uuid NOT NULL,
	"pedido_id" uuid NOT NULL,
	CONSTRAINT "usos_de_cupon_codigo_cliente_id_pk" PRIMARY KEY("codigo","cliente_id")
);
--> statement-breakpoint
ALTER TABLE "platos" ADD CONSTRAINT "platos_restaurante_id_restaurantes_id_fk" FOREIGN KEY ("restaurante_id") REFERENCES "public"."restaurantes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lineas" ADD CONSTRAINT "lineas_pedido_id_pedidos_id_fk" FOREIGN KEY ("pedido_id") REFERENCES "public"."pedidos"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pedidos_por_cliente" ON "pedidos" USING btree ("cliente_id","creado_en" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "pedidos_por_restaurante" ON "pedidos" USING btree ("restaurante_id","estado");