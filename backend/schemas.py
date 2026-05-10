from datetime import datetime
from typing import Dict, List, Literal, Optional

from pydantic import BaseModel


class RegionBase(BaseModel):
  id: int
  name: str
  neighborhood: str
  latitude: float
  longitude: float
  incident: str
  eta: str
  online: int
  weather: int
  reports: int
  internal: int
  external: int
  affected_clients: int
  sla: str
  priority: str


class RegionOut(RegionBase):
  score: int
  risk_level: str
  score_breakdown: Dict[str, int]
  prediction_horizon: str
  impact_summary: str
  provider_next_action: str
  customer_next_action: str


class RegionDetailOut(RegionOut):
  recommendation: str


class ReportCreate(BaseModel):
  region_id: int
  incident: str
  contract: str
  details: Optional[str] = None


class ReportOut(BaseModel):
  id: int
  region_id: int
  incident: str
  contract: str
  details: Optional[str] = None
  created_at: datetime

  class Config:
    from_attributes = True


class ServiceOrderCreate(BaseModel):
  region_id: int
  team: str
  cause: str


class ServiceOrderStatusUpdate(BaseModel):
  status: Literal["Aberta", "Equipe acionada", "Em deslocamento", "Em atendimento", "Resolvida"]


class ServiceOrderOut(BaseModel):
  id: int
  region_id: int
  region_name: str
  priority: str
  team: str
  status: str
  cause: str
  eta: str
  sla: str
  created_at: datetime
  updated_at: datetime

  class Config:
    from_attributes = True


class CommunicationGenerateIn(BaseModel):
  region_id: int
  channel: Literal["WhatsApp", "SMS", "E-mail", "Portal do cliente"]
  audience: Literal["provider", "customer"] = "customer"


class CommunicationSendIn(CommunicationGenerateIn):
  message: str


class CommunicationOut(BaseModel):
  id: int
  region_id: int
  region_name: str
  channel: str
  message: str
  status: str
  created_at: datetime

  class Config:
    from_attributes = True


class WeatherOut(BaseModel):
  temperature: float
  precipitation: float
  wind_speed: float
  weather_code: int
  description: str
  weather_risk: Literal["Baixo", "Moderado", "Alto"]
  updated_at: str


class TeamOut(BaseModel):
  id: int
  code: str
  name: str
  status: str
  latitude: float
  longitude: float
  target_region: str

  class Config:
    from_attributes = True


class ExternalEventOut(BaseModel):
  id: int
  type: str
  title: str
  latitude: float
  longitude: float
  description: str

  class Config:
    from_attributes = True


class ProviderOut(BaseModel):
  id: int
  name: str
  city: str
  operation_profile: str
  noc_contact: str
  sla_target: str
  total_clients: int
  status: str
  plan: str
  monitored_regions: int
  clients_at_risk: int
  average_risk_score: int


class CustomerSegmentOut(BaseModel):
  id: int
  provider_id: int
  provider_name: str
  region_id: int
  region_name: str
  name: str
  customer_type: str
  clients: int
  priority: str
  satisfaction: int
  communication_channel: str
  promise: str
  last_feedback: str
  region_risk_level: str
  region_score: int
  user_impact: str


class AutonomousInsightOut(BaseModel):
  id: int
  provider_id: int
  provider_name: str
  region_id: int
  region_name: str
  source: str
  event_type: str
  severity: str
  confidence: int
  title: str
  evidence: str
  recommendation: str
  audience: str
  created_at: datetime


class ExecutiveSummaryOut(BaseModel):
  network_availability: int
  critical_regions: int
  clients_at_risk: int
  providers_monitored: int
  end_users_at_risk: int
  active_reports: int
  crews_in_field: int
  sla_at_risk: int
  external_events: int
  average_eta: str
  top_risks: List[RegionOut]
