from typing import Dict, Tuple


def calculate_score_breakdown(region) -> Dict[str, int]:
  network_stability = min(30, round(max(0, 100 - region.online) * 0.30))
  internal_history = min(20, round(region.internal * 0.62))
  weather_events = min(20, round((region.weather + region.external) * 0.40))
  user_reports = min(15, round(region.reports * 3))
  client_criticality = min(15, round(region.affected_clients / 100))

  return {
    "network_stability": network_stability,
    "internal_history": internal_history,
    "weather_events": weather_events,
    "user_reports": user_reports,
    "client_criticality": client_criticality,
  }


def calculate_region_risk(region) -> Tuple[int, str, Dict[str, int], str]:
  breakdown = calculate_score_breakdown(region)
  score = min(100, sum(breakdown.values()))

  if score >= 75:
    risk_level = "Crítico"
    recommendation = "Acionar equipe técnica imediatamente, comunicar clientes impactados e verificar rota de fibra."
  elif score >= 45:
    risk_level = "Atenção"
    recommendation = "Monitorar região, validar reportes e preparar equipe de contingência."
  else:
    risk_level = "Estável"
    recommendation = "Manter monitoramento automático sem ação imediata."

  return score, risk_level, breakdown, recommendation


def build_prediction_context(region, score: int, risk_level: str) -> Dict[str, str]:
  if risk_level == "Crítico":
    return {
      "prediction_horizon": "0-6 horas",
      "impact_summary": f"{region.affected_clients} clientes podem sofrer queda ou degradação severa se o incidente evoluir.",
      "provider_next_action": "Abrir war room técnico, confirmar rota afetada, acionar equipe de campo e manter SLA sob acompanhamento.",
      "customer_next_action": "Comunicar clientes sob risco com previsão honesta, canal de atualização e orientação simples de acompanhamento.",
    }

  if risk_level == "Atenção":
    return {
      "prediction_horizon": "6-24 horas",
      "impact_summary": f"{region.affected_clients} clientes estão em área sensível e podem notar lentidão ou intermitência.",
      "provider_next_action": "Validar sinais externos, preparar contingência e priorizar testes antes da abertura massiva de chamados.",
      "customer_next_action": "Enviar aviso preventivo apenas para clientes mais sensíveis, evitando alarme desnecessário.",
    }

  return {
    "prediction_horizon": "24-72 horas",
    "impact_summary": "Sem tendência relevante de indisponibilidade para usuários finais neste momento.",
    "provider_next_action": "Manter coleta automática de sinais e revisar anomalias apenas se o score subir.",
    "customer_next_action": "Não há necessidade de comunicação ativa; manter status público como operação normal.",
  }
