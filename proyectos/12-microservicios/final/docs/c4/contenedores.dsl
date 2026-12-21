workspace "Pedidos" {
  model {
    cliente = person "Cliente"
    pasarela = softwareSystem "Pasarela de pagos" "Externa"

    sistema = softwareSystem "Pedidos" {
      app = container "App del cliente" "" "React"
      gateway = container "Gateway" "Elige el servicio según la ruta" "nginx"
      monolito = container "Monolito modular" "Pedidos, Menú y Cocina" "Node + Hono"
      pagos = container "Pagos" "Cobros y reembolsos" "Node + Hono"
      reparto = container "Reparto" "Asigna y sigue las entregas" "Node + Hono"
      notificaciones = container "Notificaciones" "Avisa al cliente" "Node"
      soporte = container "BFF de soporte" "Junta tres servicios en una pantalla" "Node + Hono"
      broker = container "Broker" "Eventos y comandos" "RabbitMQ"
    }

    cliente -> app "Pide y paga"
    app -> gateway "HTTPS"
    gateway -> monolito "/api"
    gateway -> pagos "/api/pagos"
    gateway -> reparto "/api/reparto"
    gateway -> soporte "/api/soporte"
    monolito -> pagos "Iniciar un cobro (HTTP)"
    pagos -> pasarela "Cobrar y devolver (HTTPS)"
    monolito -> broker "PedidoAceptado, ComandaLista, Reembolsar…"
    pagos -> broker "PagoConfirmado, ReembolsoHecho…"
    reparto -> broker "RepartidorAsignado, EntregaCompletada"
    broker -> notificaciones "Lo que hay que avisar"
  }
  views {
    container sistema { include * autolayout lr }
  }
}
