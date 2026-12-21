workspace "Mi sistema" {
  model {
    persona = person "Quien lo usa"
    externo = softwareSystem "Un sistema de otros"
    sistema = softwareSystem "Mi sistema" {
      web = container "La web" "" "¿?"
      api = container "La API" "" "¿?"
      base = container "La base" "" "¿?"
    }
    persona -> web "¿Para qué?"
    web -> api "HTTPS"
    api -> base "Lee y escribe"
    api -> externo "¿Qué le pide?"
  }
  views {
    systemContext sistema { include * autolayout lr }
    container sistema { include * autolayout lr }
  }
}
