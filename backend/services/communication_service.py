def generate_communication_message(region, audience: str = "customer"):
  if audience == "provider":
    return (
      f"Alerta operacional NetAlert para {region.name} ({region.neighborhood}): "
      f"incidente provável: {region.incident}. Prioridade atual {region.priority}, "
      f"{region.affected_clients} clientes sob risco e previsão estimada {region.eta}. "
      "Recomendação: validar rota, registrar evidências, acionar equipe e manter atualização de SLA."
    )

  return (
    f"Identificamos risco de instabilidade na região {region.neighborhood}. "
    "Nossa equipe já está acompanhando a situação de forma preventiva. "
    f"Possível impacto: {region.incident}. Previsão estimada de normalização: {region.eta}. "
    "Você pode acompanhar novas atualizações pelo app ou portal do cliente."
  )
