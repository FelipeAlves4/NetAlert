from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from database import Base


class Region(Base):
  __tablename__ = "regions"

  id = Column(Integer, primary_key=True, index=True)
  name = Column(String, nullable=False, unique=True)
  neighborhood = Column(String, nullable=False)
  latitude = Column(Float, nullable=False)
  longitude = Column(Float, nullable=False)
  incident = Column(String, nullable=False)
  eta = Column(String, nullable=False)
  online = Column(Integer, nullable=False)
  weather = Column(Integer, nullable=False)
  reports = Column(Integer, nullable=False, default=0)
  internal = Column(Integer, nullable=False)
  external = Column(Integer, nullable=False)
  affected_clients = Column(Integer, nullable=False)
  sla = Column(String, nullable=False)
  priority = Column(String, nullable=False)

  reports_rel = relationship("Report", back_populates="region")
  customer_segments = relationship("CustomerSegment", back_populates="region")
  autonomous_insights = relationship("AutonomousInsight", back_populates="region")


class Provider(Base):
  __tablename__ = "providers"

  id = Column(Integer, primary_key=True, index=True)
  name = Column(String, nullable=False, unique=True)
  city = Column(String, nullable=False)
  operation_profile = Column(String, nullable=False)
  noc_contact = Column(String, nullable=False)
  sla_target = Column(String, nullable=False)
  total_clients = Column(Integer, nullable=False)
  status = Column(String, nullable=False)
  plan = Column(String, nullable=False)

  customer_segments = relationship("CustomerSegment", back_populates="provider")
  autonomous_insights = relationship("AutonomousInsight", back_populates="provider")


class Report(Base):
  __tablename__ = "reports"

  id = Column(Integer, primary_key=True, index=True)
  region_id = Column(Integer, ForeignKey("regions.id"), nullable=False)
  incident = Column(String, nullable=False)
  contract = Column(String, nullable=False)
  details = Column(Text, nullable=True)
  created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

  region = relationship("Region", back_populates="reports_rel")


class ServiceOrder(Base):
  __tablename__ = "service_orders"

  id = Column(Integer, primary_key=True, index=True)
  region_id = Column(Integer, ForeignKey("regions.id"), nullable=False)
  region_name = Column(String, nullable=False)
  priority = Column(String, nullable=False)
  team = Column(String, nullable=False)
  status = Column(String, nullable=False)
  cause = Column(String, nullable=False)
  eta = Column(String, nullable=False)
  sla = Column(String, nullable=False)
  created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
  updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)


class Communication(Base):
  __tablename__ = "communications"

  id = Column(Integer, primary_key=True, index=True)
  region_id = Column(Integer, ForeignKey("regions.id"), nullable=False)
  region_name = Column(String, nullable=False)
  channel = Column(String, nullable=False)
  message = Column(Text, nullable=False)
  status = Column(String, nullable=False)
  created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)


class CustomerSegment(Base):
  __tablename__ = "customer_segments"

  id = Column(Integer, primary_key=True, index=True)
  provider_id = Column(Integer, ForeignKey("providers.id"), nullable=False)
  region_id = Column(Integer, ForeignKey("regions.id"), nullable=False)
  name = Column(String, nullable=False)
  customer_type = Column(String, nullable=False)
  clients = Column(Integer, nullable=False)
  priority = Column(String, nullable=False)
  satisfaction = Column(Integer, nullable=False)
  communication_channel = Column(String, nullable=False)
  promise = Column(String, nullable=False)
  last_feedback = Column(Text, nullable=False)

  provider = relationship("Provider", back_populates="customer_segments")
  region = relationship("Region", back_populates="customer_segments")


class Team(Base):
  __tablename__ = "teams"

  id = Column(Integer, primary_key=True, index=True)
  code = Column(String, nullable=False, unique=True)
  name = Column(String, nullable=False)
  status = Column(String, nullable=False)
  latitude = Column(Float, nullable=False)
  longitude = Column(Float, nullable=False)
  target_region = Column(String, nullable=False)


class ExternalEvent(Base):
  __tablename__ = "external_events"

  id = Column(Integer, primary_key=True, index=True)
  type = Column(String, nullable=False)
  title = Column(String, nullable=False)
  latitude = Column(Float, nullable=False)
  longitude = Column(Float, nullable=False)
  description = Column(Text, nullable=False)


class AutonomousInsight(Base):
  __tablename__ = "autonomous_insights"

  id = Column(Integer, primary_key=True, index=True)
  provider_id = Column(Integer, ForeignKey("providers.id"), nullable=False)
  region_id = Column(Integer, ForeignKey("regions.id"), nullable=False)
  source = Column(String, nullable=False)
  event_type = Column(String, nullable=False)
  severity = Column(String, nullable=False)
  confidence = Column(Integer, nullable=False)
  title = Column(String, nullable=False)
  evidence = Column(Text, nullable=False)
  recommendation = Column(Text, nullable=False)
  audience = Column(String, nullable=False)
  created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

  provider = relationship("Provider", back_populates="autonomous_insights")
  region = relationship("Region", back_populates="autonomous_insights")
