from datetime import datetime, timezone

from models import ServiceOrder


def create_service_order(db, region, team: str, cause: str):
  order = ServiceOrder(
    region_id=region.id,
    region_name=region.name,
    priority=region.priority,
    team=team,
    status="Aberta",
    cause=cause,
    eta=region.eta,
    sla=region.sla,
    created_at=datetime.now(timezone.utc),
    updated_at=datetime.now(timezone.utc),
  )
  db.add(order)
  db.commit()
  db.refresh(order)
  return order
