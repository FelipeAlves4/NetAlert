from datetime import datetime, timezone

from database import Base, SessionLocal, engine
from models import AutonomousInsight, Communication, CustomerSegment, ExternalEvent, Provider, Region, Report, ServiceOrder, Team

Base.metadata.create_all(bind=engine)


def run_seed():
  db = SessionLocal()
  try:
    db.query(Communication).delete()
    db.query(ServiceOrder).delete()
    db.query(Report).delete()
    db.query(AutonomousInsight).delete()
    db.query(CustomerSegment).delete()
    db.query(ExternalEvent).delete()
    db.query(Team).delete()
    db.query(Provider).delete()
    db.query(Region).delete()
    db.commit()

    regions = [
      Region(name="Sul 4", neighborhood="Zona Sul / Marília", latitude=-22.2388, longitude=-49.9539, incident="Rompimento de fibra óptica", eta="5h23", online=58, weather=18, reports=7, internal=32, external=24, affected_clients=1240, sla="SLA em risco", priority="P1"),
      Region(name="Oeste 2", neighborhood="Zona Oeste / Marília", latitude=-22.2258, longitude=-49.9822, incident="CTO vandalizada", eta="0h53", online=69, weather=8, reports=4, internal=27, external=15, affected_clients=780, sla="SLA em risco", priority="P1"),
      Region(name="Norte 1", neighborhood="Zona Norte / Marília", latitude=-22.1948, longitude=-49.9566, incident="Rompimento de fibra óptica", eta="2h53", online=76, weather=15, reports=3, internal=19, external=18, affected_clients=520, sla="Acompanhar", priority="P2"),
      Region(name="Norte 2", neighborhood="Jardim Maria Izabel", latitude=-22.1978, longitude=-49.9289, incident="Chuva forte próxima à rota", eta="3h12", online=81, weather=22, reports=2, internal=13, external=23, affected_clients=430, sla="Acompanhar", priority="P2"),
      Region(name="Centro", neighborhood="Centro / Marília", latitude=-22.2171, longitude=-49.9501, incident="Operação normal", eta="-", online=96, weather=4, reports=0, internal=6, external=5, affected_clients=95, sla="Normal", priority="P4"),
      Region(name="Vale Verde", neighborhood="Residencial Vale Verde", latitude=-22.1862, longitude=-49.9237, incident="Operação normal", eta="-", online=98, weather=3, reports=0, internal=4, external=4, affected_clients=40, sla="Normal", priority="P4"),
      Region(name="Unimar", neighborhood="Região Universitária", latitude=-22.2512, longitude=-49.9637, incident="Oscilação leve", eta="4h10", online=91, weather=7, reports=1, internal=9, external=8, affected_clients=180, sla="Monitorar", priority="P3"),
    ]
    db.add_all(regions)

    providers = [
      Provider(name="Fibra Mais Marília", city="Marília/SP", operation_profile="ISP regional residencial", noc_contact="noc@fibramais.example", sla_target="99,5%", total_clients=4600, status="Operação sob atenção", plan="NetAlert Pro"),
      Provider(name="Conecta Oeste", city="Marília/SP", operation_profile="ISP regional misto", noc_contact="noc@conectaoeste.example", sla_target="99,3%", total_clients=3150, status="SLA em risco", plan="NetAlert Pro"),
      Provider(name="SinalNet Empresas", city="Marília/SP", operation_profile="B2B e condomínios", noc_contact="operacoes@sinalnet.example", sla_target="99,8%", total_clients=1280, status="Estável com monitoramento", plan="NetAlert Enterprise"),
    ]
    db.add_all(providers)
    db.flush()

    teams = [
      Team(code="EQ-01", name="Equipe Campo 01", status="Em deslocamento", latitude=-22.2326, longitude=-49.9608, target_region="Sul 4"),
      Team(code="EQ-02", name="Equipe Campo 02", status="Atendimento em andamento", latitude=-22.2251, longitude=-49.9745, target_region="Oeste 2"),
      Team(code="EQ-03", name="Equipe Campo 03", status="Disponível", latitude=-22.2118, longitude=-49.9436, target_region="Centro"),
    ]
    db.add_all(teams)

    events = [
      ExternalEvent(type="weather", title="Núcleo de chuva intensa", latitude=-22.1994, longitude=-49.9336, description="Risco de interferência por chuva e descarga elétrica."),
      ExternalEvent(type="works", title="Obra urbana", latitude=-22.2268, longitude=-49.9742, description="Intervenção próxima a rota subterrânea de fibra."),
      ExternalEvent(type="energy", title="Oscilação elétrica", latitude=-22.2392, longitude=-49.9532, description="Evento externo pode afetar equipamentos de borda."),
    ]
    db.add_all(events)

    db.add_all(
      [
        CustomerSegment(provider=providers[0], region=regions[0], name="Residencial Sul", customer_type="Residencial", clients=940, priority="P1", satisfaction=68, communication_channel="WhatsApp", promise="Avisar antes da queda virar chamado em massa.", last_feedback="Clientes relatam quedas rápidas em horário comercial."),
        CustomerSegment(provider=providers[0], region=regions[3], name="Residencial Norte", customer_type="Residencial", clients=510, priority="P2", satisfaction=74, communication_channel="Portal do cliente", promise="Explicar risco climático sem gerar alarme.", last_feedback="Usuários pedem previsão mais objetiva em dias de chuva."),
        CustomerSegment(provider=providers[1], region=regions[1], name="Bairros Oeste", customer_type="Residencial", clients=780, priority="P1", satisfaction=61, communication_channel="SMS", promise="Comunicar incidente físico e prazo de deslocamento.", last_feedback="Abertura de chamados duplicados quando não há atualização."),
        CustomerSegment(provider=providers[1], region=regions[2], name="Comércios Norte", customer_type="Empresarial", clients=230, priority="P1", satisfaction=72, communication_channel="WhatsApp", promise="Priorizar clientes com operação de pagamento e atendimento.", last_feedback="Comércios precisam de status em linguagem simples para repassar internamente."),
        CustomerSegment(provider=providers[2], region=regions[4], name="Empresas Centro", customer_type="Empresarial", clients=360, priority="P2", satisfaction=86, communication_channel="E-mail", promise="Manter disponibilidade e enviar evidências quando houver risco.", last_feedback="Boa percepção quando há relatório pós-incidente."),
        CustomerSegment(provider=providers[2], region=regions[6], name="Condomínios Universitários", customer_type="Condomínio", clients=420, priority="P2", satisfaction=79, communication_channel="Portal do cliente", promise="Evitar surpresa em picos de uso noturno.", last_feedback="Síndicos solicitam previsão de estabilidade por período."),
      ]
    )

    db.add_all(
      [
        AutonomousInsight(provider=providers[0], region=regions[0], source="Clima + histórico interno", event_type="weather", severity="Crítico", confidence=89, title="Chuva e reincidência elevam risco no Sul 4", evidence="Rota sensível a solo encharcado, 7 reportes recentes e estabilidade abaixo de 60%.", recommendation="Acionar equipe, validar rota alternativa e comunicar usuários residenciais antes do pico noturno.", audience="provider"),
        AutonomousInsight(provider=providers[1], region=regions[1], source="Evento urbano", event_type="works", severity="Crítico", confidence=84, title="Obra urbana próxima à CTO Oeste 2", evidence="Evento externo localizado próximo à rota subterrânea e incidente físico já reportado.", recommendation="Conferir integridade da CTO, isolar trecho e enviar comunicado com previsão de deslocamento.", audience="provider"),
        AutonomousInsight(provider=providers[1], region=regions[2], source="Reportes colaborativos", event_type="reports", severity="Atenção", confidence=76, title="Crescimento de reportes em clientes empresariais", evidence="Comércios do Norte 1 indicam instabilidade intermitente em janela comercial.", recommendation="Executar teste de rota e priorizar comunicação para clientes com operação crítica.", audience="customer"),
        AutonomousInsight(provider=providers[2], region=regions[6], source="Padrão de uso", event_type="capacity", severity="Atenção", confidence=71, title="Unimar pode sofrer degradação em pico noturno", evidence="Oscilação leve, evento urbano e concentração de condomínios universitários.", recommendation="Monitorar capacidade antes do pico e preparar status preventivo para síndicos.", audience="customer"),
      ]
    )

    db.add_all(
      [
        ServiceOrder(region_id=1, region_name="Sul 4", priority="P1", team="EQ-01", status="Em deslocamento", cause="Rompimento de fibra óptica", eta="5h23", sla="SLA em risco", created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc)),
        ServiceOrder(region_id=2, region_name="Oeste 2", priority="P1", team="EQ-02", status="Em atendimento", cause="CTO vandalizada", eta="0h53", sla="SLA em risco", created_at=datetime.now(timezone.utc), updated_at=datetime.now(timezone.utc)),
      ]
    )

    db.add_all(
      [
        Report(region_id=1, incident="Queda total", contract="Cliente 1042", details="Sem conexão desde as 14h20. Vizinhos também relatam instabilidade."),
        Report(region_id=2, incident="CTO vandalizada", contract="Técnico externo", details="Caixa aberta e cabos expostos próximo à avenida principal."),
      ]
    )

    db.commit()
    print("Seed executado com sucesso.")
  finally:
    db.close()


if __name__ == "__main__":
  run_seed()
