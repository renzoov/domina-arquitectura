-- Se ejecuta una vez, al crear el contenedor. Un usuario por servicio, dueño de su base y sin acceso a las otras.
create role pedidos login password 'pedidos';
create role pagos login password 'pagos';
create role reparto login password 'reparto';
create role notificaciones login password 'notificaciones';

create database pedidos owner pedidos;
create database pedidos_pagos owner pagos;
create database pedidos_reparto owner reparto;
create database pedidos_notificaciones owner notificaciones;

-- Por defecto, cualquier usuario puede conectarse a cualquier base
revoke connect on database pedidos, pedidos_pagos, pedidos_reparto, pedidos_notificaciones from public;
