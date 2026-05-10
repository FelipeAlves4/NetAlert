from datetime import datetime, timezone
from typing import List

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import models
import schemas
from database import Base, engine, get_db
from services.communication_service import generate_communication_message
from services.order_service import create_service_order
from services.risk_service import build_prediction_context, calculate_region_risk
from services.weather_service import fetch_weather

Base.metadata.create_all(bind=engine)

app = FastAPI(title="NetAlert API", version="1.0.0")

app.add_middleware(
  CORSMiddleware,
  allow_origins=[
    "http://localhost:5500",
    "http://127.0.0.1:5500",
  ],
  allow_credentials=True,
  allow_methods=["*"],
  allow_headers=["*"],
)

VALID_ORDER_STATUS = {"Aberta", "Equipe acionada", "Em deslocamento", "Em atendimento", "Resolvida"}
VALID_CHANNELS = {"WhatsApp", "SMS", "E-mail", "Portal do cliente"}


def region_to_payload(region: models.Region):
  score, risk_level, breakdown, recommendation = calculate_region_risk(region)
  prediction = build_prediction_context(region, score, risk_level)
  return {
    "id": region.id,
    "name": region.name,
    "neighborhood": region.neighborhood,
    "latitude": region.latitude,
    "longitude": region.longitude,
    "incident": region.incident,
    "eta": region.eta,
    "online": region.online,
    "weather": region.weather,
    "reports": region.reports,
    "internal": region.internal,
    "external": region.external,
    "affected_clients": region.affected_clients,
    "sla": region.sla,
    "priority": region.priority,
    "score": score,
    "risk_level": risk_level,
    "score_breakdown": breakdown,
    "recommendation": recommendation,
    **prediction,
  }


def provider_to_payload(provider: models.Provider, db: Session):
  segments = db.query(models.CustomerSegment).filter(models.CustomerSegment.provider_id == provider.id).all()
  region_ids = {segment.region_id for segment in segments}
  regions = db.query(models.Region).filter(models.Region.id.in_(region_ids)).all() if region_ids else []
  enriched = [region_to_payload(region) for region in regions]
  risky_region_ids = {region["id"] for region in enriched if region["risk_level"] != "Estável"}
  clients_at_risk = sum(segment.clients for segment in segments if segment.region_id in risky_region_ids)
  average_risk_score = round(sum(region["score"] for region in enriched) / len(enriched)) if enriched else 0

  return {
    "id": provider.id,
    "name": provider.name,
    "city": provider.city,
    "operation_profile": provider.operation_profile,
    "noc_contact": provider.noc_contact,
    "sla_target": provider.sla_target,
    "total_clients": provider.total_clients,
    "status": provider.status,
    "plan": provider.plan,
    "monitored_regions": len(region_ids),
    "clients_at_risk": clients_at_risk,
    "average_risk_score": average_risk_score,
  }


def customer_segment_to_payload(segment: models.CustomerSegment):
  region_payload = region_to_payload(segment.region)
  risk_level = region_payload["risk_level"]
  if risk_level == "Crítico":
    user_impact = "Alto: possível queda, lentidão severa ou intermitência para usuários finais."
  elif risk_level == "Atenção":
    user_impact = "Moderado: possível lentidão ou instabilidade localizada."
  else:
    user_impact = "Baixo: operação normal, apenas monitoramento preventivo."

  return {
    "id": segment.id,
    "provider_id": segment.provider_id,
    "provider_name": segment.provider.name,
    "region_id": segment.region_id,
    "region_name": segment.region.name,
    "name": segment.name,
    "customer_type": segment.customer_type,
    "clients": segment.clients,
    "priority": segment.priority,
    "satisfaction": segment.satisfaction,
    "communication_channel": segment.communication_channel,
    "promise": segment.promise,
    "last_feedback": segment.last_feedback,
    "region_risk_level": risk_level,
    "region_score": region_payload["score"],
    "user_impact": user_impact,
  }


def insight_to_payload(insight: models.AutonomousInsight):
  return {
    "id": insight.id,
    "provider_id": insight.provider_id,
    "provider_name": insight.provider.name,
    "region_id": insight.region_id,
    "region_name": insight.region.name,
    "source": insight.source,
    "event_type": insight.event_type,
    "severity": insight.severity,
    "confidence": insight.confidence,
    "title": insight.title,
    "evidence": insight.evidence,
    "recommendation": insight.recommendation,
    "audience": insight.audience,
    "created_at": insight.created_at,
  }


def apply_region_risk_policy(region: models.Region):
  _, risk_level, _, _ = calculate_region_risk(region)
  if risk_level == "Crítico":
    region.priority = "P1"
    region.sla = "SLA em risco"
  elif risk_level == "Atenção":
    region.priority = "P2"
    if "risco" not in (region.sla or "").lower():
      region.sla = "Acompanhar"
  else:
    region.priority = "P4"
    region.sla = "Normal"


@app.get("/api/health")
def health():
  return {"status": "online", "service": "NetAlert API"}


@app.get("/api/regions", response_model=List[schemas.RegionOut])
def list_regions(db: Session = Depends(get_db)):
  regions = db.query(models.Region).order_by(models.Region.id).all()
  return [region_to_payload(region) for region in regions]


@app.get("/api/regions/{region_id}", response_model=schemas.RegionDetailOut)
def get_region(region_id: int, db: Session = Depends(get_db)):
  region = db.query(models.Region).filter(models.Region.id == region_id).first()
  if not region:
    raise HTTPException(status_code=404, detail="Região não encontrada")
  return region_to_payload(region)


@app.post("/api/regions/recalculate", response_model=List[schemas.RegionOut])
def recalculate_regions(db: Session = Depends(get_db)):
  regions = db.query(models.Region).order_by(models.Region.id).all()
  return [region_to_payload(region) for region in regions]


@app.get("/api/reports", response_model=List[schemas.ReportOut])
def list_reports(db: Session = Depends(get_db)):
  return db.query(models.Report).order_by(models.Report.created_at.desc()).all()


@app.post("/api/reports", response_model=schemas.ReportOut)
def create_report(payload: schemas.ReportCreate, db: Session = Depends(get_db)):
  region = db.query(models.Region).filter(models.Region.id == payload.region_id).first()
  if not region:
    raise HTTPException(status_code=404, detail="Região não encontrada")

  report = models.Report(
    region_id=payload.region_id,
    incident=payload.incident,
    contract=payload.contract,
    details=payload.details or "",
  )
  db.add(report)

  region.reports = (region.reports or 0) + 1
  region.online = max(45, region.online - 3)
  region.incident = payload.incident
  region.internal = min(36, region.internal + 4)
  region.affected_clients = min(2000, region.affected_clients + 70)
  apply_region_risk_policy(region)
  _, risk_level, _, _ = calculate_region_risk(region)
  if risk_level == "Crítico":
    existing_order = (
      db.query(models.ServiceOrder)
      .filter(models.ServiceOrder.region_id == region.id, models.ServiceOrder.status != "Resolvida")
      .first()
    )
    if not existing_order:
      create_service_order(db, region, "EQ-01", payload.incident)

  db.commit()
  db.refresh(report)
  return report


@app.get("/api/service-orders", response_model=List[schemas.ServiceOrderOut])
def list_service_orders(db: Session = Depends(get_db)):
  return db.query(models.ServiceOrder).order_by(models.ServiceOrder.updated_at.desc()).all()


@app.post("/api/service-orders", response_model=schemas.ServiceOrderOut)
def create_order(payload: schemas.ServiceOrderCreate, db: Session = Depends(get_db)):
  region = db.query(models.Region).filter(models.Region.id == payload.region_id).first()
  if not region:
    raise HTTPException(status_code=404, detail="Região não encontrada")
  team = db.query(models.Team).filter(models.Team.code == payload.team).first()
  if not team:
    raise HTTPException(status_code=400, detail="Equipe inválida")
  return create_service_order(db, region, payload.team, payload.cause)


@app.patch("/api/service-orders/{order_id}/status", response_model=schemas.ServiceOrderOut)
def update_order_status(order_id: int, payload: schemas.ServiceOrderStatusUpdate, db: Session = Depends(get_db)):
  if payload.status not in VALID_ORDER_STATUS:
    raise HTTPException(status_code=400, detail="Status inválido")
  order = db.query(models.ServiceOrder).filter(models.ServiceOrder.id == order_id).first()
  if not order:
    raise HTTPException(status_code=404, detail="Ordem de serviço não encontrada")
  order.status = payload.status
  order.updated_at = datetime.now(timezone.utc)
  if payload.status == "Resolvida":
    region = db.query(models.Region).filter(models.Region.id == order.region_id).first()
    if region:
      region.online = min(100, region.online + 8)
      region.affected_clients = max(0, region.affected_clients - 120)
      region.reports = max(0, region.reports - 1)
      apply_region_risk_policy(region)
  db.commit()
  db.refresh(order)
  return order


@app.get("/api/communications", response_model=List[schemas.CommunicationOut])
def list_communications(db: Session = Depends(get_db)):
  return db.query(models.Communication).order_by(models.Communication.created_at.desc()).all()


@app.post("/api/communications/generate")
def generate_communication(payload: schemas.CommunicationGenerateIn, db: Session = Depends(get_db)):
  if payload.channel not in VALID_CHANNELS:
    raise HTTPException(status_code=400, detail="Canal inválido")
  region = db.query(models.Region).filter(models.Region.id == payload.region_id).first()
  if not region:
    raise HTTPException(status_code=404, detail="Região não encontrada")

  return {
    "region_id": region.id,
    "channel": payload.channel,
    "audience": payload.audience,
    "message": generate_communication_message(region, payload.audience),
  }


@app.post("/api/communications/send", response_model=schemas.CommunicationOut)
def send_communication(payload: schemas.CommunicationSendIn, db: Session = Depends(get_db)):
  if payload.channel not in VALID_CHANNELS:
    raise HTTPException(status_code=400, detail="Canal inválido")
  if not payload.message or not payload.message.strip():
    raise HTTPException(status_code=400, detail="Mensagem não pode ser vazia")
  region = db.query(models.Region).filter(models.Region.id == payload.region_id).first()
  if not region:
    raise HTTPException(status_code=404, detail="Região não encontrada")

  communication = models.Communication(
    region_id=region.id,
    region_name=region.name,
    channel=payload.channel,
    message=payload.message,
    status="Enviado",
  )
  db.add(communication)
  db.commit()
  db.refresh(communication)
  return communication


@app.get("/api/weather", response_model=schemas.WeatherOut)
def weather():
  try:
    return fetch_weather()
  except Exception:
    return {
      "temperature": 25.0,
      "precipitation": 0.0,
      "wind_speed": 12.0,
      "weather_code": 3,
      "description": "Nublado",
      "weather_risk": "Baixo",
      "updated_at": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/teams", response_model=List[schemas.TeamOut])
def list_teams(db: Session = Depends(get_db)):
  return db.query(models.Team).order_by(models.Team.code).all()


@app.get("/api/external-events", response_model=List[schemas.ExternalEventOut])
def list_external_events(db: Session = Depends(get_db)):
  return db.query(models.ExternalEvent).order_by(models.ExternalEvent.id).all()


@app.get("/api/providers", response_model=List[schemas.ProviderOut])
def list_providers(db: Session = Depends(get_db)):
  providers = db.query(models.Provider).order_by(models.Provider.name).all()
  return [provider_to_payload(provider, db) for provider in providers]


@app.get("/api/customer-impact", response_model=List[schemas.CustomerSegmentOut])
def customer_impact(db: Session = Depends(get_db)):
  segments = db.query(models.CustomerSegment).order_by(models.CustomerSegment.priority, models.CustomerSegment.clients.desc()).all()
  return [customer_segment_to_payload(segment) for segment in segments]


@app.get("/api/autonomous-insights", response_model=List[schemas.AutonomousInsightOut])
def autonomous_insights(db: Session = Depends(get_db)):
  insights = db.query(models.AutonomousInsight).order_by(models.AutonomousInsight.confidence.desc()).all()
  return [insight_to_payload(insight) for insight in insights]


@app.get("/api/system-blueprint")
def system_blueprint():
  return {
    "mission": "Antecipar instabilidades, proteger o SLA dos provedores e reduzir impacto percebido por usuários finais.",
    "audiences": [
      {"name": "Interfocus", "need": "Monitorar a carteira de provedores, padronizar resposta e provar valor operacional."},
      {"name": "Provedores", "need": "Priorizar equipes, reduzir tempo de indisponibilidade e comunicar clientes com clareza."},
      {"name": "Usuários finais", "need": "Receber avisos objetivos, previsão realista e acompanhamento sem precisar abrir vários chamados."},
    ],
    "operating_loop": [
      "Coletar sinais internos, reportes de usuários, clima e eventos externos.",
      "Calcular risco por região e estimar horizonte de impacto.",
      "Recomendar ação técnica, comunicação preventiva e ordem de serviço.",
      "Aprender com resolução, feedback e reincidência por região.",
    ],
  }


@app.get("/api/executive-summary", response_model=schemas.ExecutiveSummaryOut)
def executive_summary(db: Session = Depends(get_db)):
  regions = db.query(models.Region).all()
  teams = db.query(models.Team).all()
  reports_count = db.query(models.Report).count()
  external_events_count = db.query(models.ExternalEvent).count()
  providers_count = db.query(models.Provider).count()
  customer_segments = db.query(models.CustomerSegment).all()

  enriched = [region_to_payload(region) for region in regions]
  critical = [region for region in enriched if region["risk_level"] == "Crítico"]
  risky = [region for region in enriched if region["risk_level"] != "Estável"]

  network_availability = round(sum(region["online"] for region in enriched) / len(enriched)) if enriched else 0
  clients_at_risk = sum(region["affected_clients"] for region in risky)
  risky_region_ids = {region["id"] for region in risky}
  end_users_at_risk = sum(segment.clients for segment in customer_segments if segment.region_id in risky_region_ids)
  sla_at_risk = sum(1 for region in enriched if "risco" in region["sla"].lower())
  average_eta = " • ".join(region["eta"] for region in risky[:3]) if risky else "Sem risco imediato"
  top_risks = sorted(enriched, key=lambda item: item["score"], reverse=True)[:3]

  return {
    "network_availability": network_availability,
    "critical_regions": len(critical),
    "clients_at_risk": clients_at_risk,
    "providers_monitored": providers_count,
    "end_users_at_risk": end_users_at_risk,
    "active_reports": reports_count,
    "crews_in_field": len(teams),
    "sla_at_risk": sla_at_risk,
    "external_events": external_events_count,
    "average_eta": average_eta,
    "top_risks": top_risks,
  }
