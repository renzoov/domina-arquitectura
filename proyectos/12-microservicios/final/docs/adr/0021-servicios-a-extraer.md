# 21. Qué servicios se extraen, y cuáles no

**Estado:** aceptada

## Contexto

El monolito modular funciona con varias copias. Lo que duele es otra cosa: Pagos necesita auditoría y un equipo propio, Reparto recibe
posiciones todo el tiempo, y ningún equipo del proyecto operó antes más de un servicio.

## Decisión

Se extraen **Notificaciones, Pagos y Reparto**, en ese orden.

- **Notificaciones** primero: nadie espera su respuesta. Con ella se aprende a desplegar, vigilar y volver atrás.
- **Pagos** después: es el que más razones tiene, y el que menos perdona.
- **Reparto** al final, por la carga.

**Pedidos, Menú y Cocina se quedan juntos.** Cambian a la vez, los cuida el mismo equipo y se consultan todo el tiempo.

## Consecuencias

- Cada servicio tiene su base. Las consultas que cruzaban módulos usan copias locales, que se arman con los mensajes.
- Pedir un cobro ahora puede no tener respuesta. Se le dice al cliente, y el pedido queda guardado.
- Hay cinco procesos que operar donde antes había uno.
- Se revisa en seis meses, con las métricas de despliegue y de carga. Si no mejoró lo que prometía, se puede volver: el puerto `Cobrador` sigue ahí.
