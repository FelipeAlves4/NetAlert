const MARILIA_CENTER = [-22.2171, -49.9501];
const API_BASE_URL = 'http://localhost:8000/api';

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  if (!response.ok) {
    throw new Error(`Erro na API (${response.status}) para ${path}`);
  }
  return response.json();
}

function regionFromApi(item) {
  return {
    id: item.id,
    name: item.name,
    neighborhood: item.neighborhood,
    incident: item.incident,
    eta: item.eta,
    online: item.online,
    weather: item.weather,
    reports: item.reports,
    internal: item.internal,
    external: item.external,
    lat: item.latitude,
    lng: item.longitude,
    affectedClients: item.affected_clients,
    sla: item.sla,
    priority: item.priority,
    cause: item.incident,
    predictionHorizon: item.prediction_horizon,
    impactSummary: item.impact_summary,
    providerNextAction: item.provider_next_action,
    customerNextAction: item.customer_next_action,
    externalFactors: ['Eventos externos monitorados'],
    sensitiveWeather: true,
    assetType: 'Região'
  };
}

function providerFromApi(item) {
  return {
    id: item.id,
    name: item.name,
    city: item.city,
    operationProfile: item.operation_profile,
    nocContact: item.noc_contact,
    slaTarget: item.sla_target,
    totalClients: item.total_clients,
    status: item.status,
    plan: item.plan,
    monitoredRegions: item.monitored_regions,
    clientsAtRisk: item.clients_at_risk,
    averageRiskScore: item.average_risk_score
  };
}

function customerSegmentFromApi(item) {
  return {
    id: item.id,
    providerId: item.provider_id,
    providerName: item.provider_name,
    regionId: item.region_id,
    regionName: item.region_name,
    name: item.name,
    customerType: item.customer_type,
    clients: item.clients,
    priority: item.priority,
    satisfaction: item.satisfaction,
    channel: item.communication_channel,
    promise: item.promise,
    lastFeedback: item.last_feedback,
    regionRisk: item.region_risk_level,
    regionScore: item.region_score,
    userImpact: item.user_impact
  };
}

function insightFromApi(item) {
  return {
    id: item.id,
    providerId: item.provider_id,
    providerName: item.provider_name,
    regionId: item.region_id,
    regionName: item.region_name,
    source: item.source,
    eventType: item.event_type,
    severity: item.severity,
    confidence: item.confidence,
    title: item.title,
    evidence: item.evidence,
    recommendation: item.recommendation,
    audience: item.audience,
    createdAt: item.created_at
  };
}

const state = {
  weather: null,
  weatherRefreshMinutes: 10,
  criticalLimit: 75,
  warningLimit: 45,
  currentView: 'dashboardView',
  circlesVisible: true,
  map: null,
  markersLayer: null,
  circlesLayer: null,
  fiberLayer: null,
  labelLayer: null,
  crewsLayer: null,
  eventsLayer: null,
  assetsLayer: null,
  weatherRiskLayer: null,
  selectedRegionId: 1,
  weatherForecast: [],
  regions: [
    {
      id: 1,
      name: 'Sul 4',
      neighborhood: 'Zona Sul / Marília',
      incident: 'Rompimento de fibra óptica',
      eta: '5h23',
      online: 58,
      weather: 18,
      reports: 7,
      internal: 32,
      external: 24,
      lat: -22.2388,
      lng: -49.9539,
      affectedClients: 1240,
      sla: 'SLA em risco',
      priority: 'P1',
      cause: 'Rompimento em rota principal de fibra',
      externalFactors: ['Chuva moderada', 'Solo encharcado'],
      sensitiveWeather: true,
      assetType: 'CTO'
    },
    {
      id: 2,
      name: 'Oeste 2',
      neighborhood: 'Zona Oeste / Marília',
      incident: 'CTO vandalizada',
      eta: '0h53',
      online: 69,
      weather: 8,
      reports: 4,
      internal: 27,
      external: 15,
      lat: -22.2258,
      lng: -49.9822,
      affectedClients: 780,
      sla: 'SLA em risco',
      priority: 'P1',
      cause: 'Dano físico em caixa de distribuição',
      externalFactors: ['Obra urbana'],
      sensitiveWeather: false,
      assetType: 'CTO'
    },
    {
      id: 3,
      name: 'Norte 1',
      neighborhood: 'Zona Norte / Marília',
      incident: 'Rompimento de fibra óptica',
      eta: '2h53',
      online: 76,
      weather: 15,
      reports: 3,
      internal: 19,
      external: 18,
      lat: -22.1948,
      lng: -49.9566,
      affectedClients: 520,
      sla: 'Acompanhar',
      priority: 'P2',
      cause: 'Instabilidade intermitente em enlace secundário',
      externalFactors: ['Rajadas de vento'],
      sensitiveWeather: true,
      assetType: 'Região'
    },
    {
      id: 4,
      name: 'Norte 2',
      neighborhood: 'Jardim Maria Izabel',
      incident: 'Chuva forte próxima à rota',
      eta: '3h12',
      online: 81,
      weather: 22,
      reports: 2,
      internal: 13,
      external: 23,
      lat: -22.1978,
      lng: -49.9289,
      affectedClients: 430,
      sla: 'Acompanhar',
      priority: 'P2',
      cause: 'Interferência climática em rede aérea',
      externalFactors: ['Núcleo de chuva intensa'],
      sensitiveWeather: true,
      assetType: 'Região'
    },
    {
      id: 5,
      name: 'Centro',
      neighborhood: 'Centro / Marília',
      incident: 'Operação normal',
      eta: '-',
      online: 96,
      weather: 4,
      reports: 0,
      internal: 6,
      external: 5,
      lat: -22.2171,
      lng: -49.9501,
      affectedClients: 95,
      sla: 'Normal',
      priority: 'P4',
      cause: 'Operação dentro dos parâmetros',
      externalFactors: ['Sem fatores relevantes'],
      sensitiveWeather: false,
      assetType: 'POP'
    },
    {
      id: 6,
      name: 'Vale Verde',
      neighborhood: 'Residencial Vale Verde',
      incident: 'Operação normal',
      eta: '-',
      online: 98,
      weather: 3,
      reports: 0,
      internal: 4,
      external: 4,
      lat: -22.1862,
      lng: -49.9237,
      affectedClients: 40,
      sla: 'Normal',
      priority: 'P4',
      cause: 'Operação dentro dos parâmetros',
      externalFactors: ['Sem fatores relevantes'],
      sensitiveWeather: true,
      assetType: 'CTO'
    },
    {
      id: 7,
      name: 'Unimar',
      neighborhood: 'Região Universitária',
      incident: 'Oscilação leve',
      eta: '4h10',
      online: 91,
      weather: 7,
      reports: 1,
      internal: 9,
      external: 8,
      lat: -22.2512,
      lng: -49.9637,
      affectedClients: 180,
      sla: 'Monitorar',
      priority: 'P3',
      cause: 'Oscilação localizada de tráfego',
      externalFactors: ['Evento urbano'],
      sensitiveWeather: false,
      assetType: 'Região'
    }
  ],
  reports: [
    {
      region: 'Sul 4',
      incident: 'Queda total',
      contract: 'Cliente 1042',
      details: 'Sem conexão desde as 14h20. Vizinhos também relatam instabilidade.',
      time: '14:26'
    },
    {
      region: 'Oeste 2',
      incident: 'CTO vandalizada',
      contract: 'Técnico externo',
      details: 'Caixa aberta e cabos expostos próximo à avenida principal.',
      time: '13:58'
    }
  ],
  crews: [
    { id: 'EQ-01', name: 'Equipe Campo 01', status: 'Em deslocamento', lat: -22.2326, lng: -49.9608, target: 'Sul 4' },
    { id: 'EQ-02', name: 'Equipe Campo 02', status: 'Atendimento em andamento', lat: -22.2251, lng: -49.9745, target: 'Oeste 2' },
    { id: 'EQ-03', name: 'Equipe Campo 03', status: 'Disponível', lat: -22.2118, lng: -49.9436, target: 'Centro' }
  ],
  externalEvents: [
    { id: 'EV-01', type: 'weather', title: 'Núcleo de chuva intensa', lat: -22.1994, lng: -49.9336, description: 'Risco de interferência por chuva e descarga elétrica.' },
    { id: 'EV-02', type: 'works', title: 'Obra urbana', lat: -22.2268, lng: -49.9742, description: 'Intervenção próxima a rota subterrânea de fibra.' },
    { id: 'EV-03', type: 'energy', title: 'Oscilação elétrica', lat: -22.2392, lng: -49.9532, description: 'Evento externo pode afetar equipamentos de borda.' }
  ],
  networkAssets: [
    { id: 'POP-CENTRO', type: 'POP', name: 'POP Centro', lat: -22.2171, lng: -49.9501, status: 'Operacional' },
    { id: 'CTO-SUL4', type: 'CTO', name: 'CTO Sul 4', lat: -22.2372, lng: -49.9558, status: 'Em atendimento' },
    { id: 'CTO-OESTE2', type: 'CTO', name: 'CTO Oeste 2', lat: -22.2243, lng: -49.9804, status: 'Atenção' }
  ],
  serviceOrders: [
    {
      id: 'OS-2026-001',
      region: 'Sul 4',
      priority: 'P1',
      teamId: 'EQ-01',
      status: 'Em deslocamento',
      cause: 'Rompimento em rota principal de fibra',
      eta: '5h23',
      sla: 'SLA em risco'
    },
    {
      id: 'OS-2026-002',
      region: 'Oeste 2',
      priority: 'P1',
      teamId: 'EQ-02',
      status: 'Em atendimento',
      cause: 'Dano físico em caixa de distribuição',
      eta: '0h53',
      sla: 'SLA em risco'
    }
  ],
  communications: [],
  providers: [
    {
      id: 1,
      name: 'Fibra Mais Marília',
      city: 'Marília/SP',
      operationProfile: 'ISP regional residencial',
      nocContact: 'noc@fibramais.example',
      slaTarget: '99,5%',
      totalClients: 4600,
      status: 'Operação sob atenção',
      plan: 'NetAlert Pro',
      monitoredRegions: 3,
      clientsAtRisk: 1450,
      averageRiskScore: 61
    },
    {
      id: 2,
      name: 'Conecta Oeste',
      city: 'Marília/SP',
      operationProfile: 'ISP regional misto',
      nocContact: 'noc@conectaoeste.example',
      slaTarget: '99,3%',
      totalClients: 3150,
      status: 'SLA em risco',
      plan: 'NetAlert Pro',
      monitoredRegions: 2,
      clientsAtRisk: 1010,
      averageRiskScore: 66
    },
    {
      id: 3,
      name: 'SinalNet Empresas',
      city: 'Marília/SP',
      operationProfile: 'B2B e condomínios',
      nocContact: 'operacoes@sinalnet.example',
      slaTarget: '99,8%',
      totalClients: 1280,
      status: 'Estável com monitoramento',
      plan: 'NetAlert Enterprise',
      monitoredRegions: 2,
      clientsAtRisk: 420,
      averageRiskScore: 34
    }
  ],
  customerSegments: [
    { id: 1, providerId: 1, providerName: 'Fibra Mais Marília', regionId: 1, regionName: 'Sul 4', name: 'Residencial Sul', customerType: 'Residencial', clients: 940, priority: 'P1', satisfaction: 68, channel: 'WhatsApp', promise: 'Avisar antes da queda virar chamado em massa.', lastFeedback: 'Clientes relatam quedas rápidas em horário comercial.', regionRisk: 'Crítico', regionScore: 75, userImpact: 'Alto: possível queda, lentidão severa ou intermitência.' },
    { id: 2, providerId: 1, providerName: 'Fibra Mais Marília', regionId: 4, regionName: 'Norte 2', name: 'Residencial Norte', customerType: 'Residencial', clients: 510, priority: 'P2', satisfaction: 74, channel: 'Portal do cliente', promise: 'Explicar risco climático sem gerar alarme.', lastFeedback: 'Usuários pedem previsão objetiva em dias de chuva.', regionRisk: 'Atenção', regionScore: 55, userImpact: 'Moderado: possível lentidão localizada.' },
    { id: 3, providerId: 2, providerName: 'Conecta Oeste', regionId: 2, regionName: 'Oeste 2', name: 'Bairros Oeste', customerType: 'Residencial', clients: 780, priority: 'P1', satisfaction: 61, channel: 'SMS', promise: 'Comunicar incidente físico e prazo de deslocamento.', lastFeedback: 'Abertura de chamados duplicados quando não há atualização.', regionRisk: 'Crítico', regionScore: 67, userImpact: 'Alto: risco de queda por dano físico em rede.' },
    { id: 4, providerId: 2, providerName: 'Conecta Oeste', regionId: 3, regionName: 'Norte 1', name: 'Comércios Norte', customerType: 'Empresarial', clients: 230, priority: 'P1', satisfaction: 72, channel: 'WhatsApp', promise: 'Priorizar clientes com operação de pagamento e atendimento.', lastFeedback: 'Comércios precisam de status simples para repassar internamente.', regionRisk: 'Atenção', regionScore: 49, userImpact: 'Moderado: instabilidade pode afetar vendas e atendimento.' },
    { id: 5, providerId: 3, providerName: 'SinalNet Empresas', regionId: 5, regionName: 'Centro', name: 'Empresas Centro', customerType: 'Empresarial', clients: 360, priority: 'P2', satisfaction: 86, channel: 'E-mail', promise: 'Manter disponibilidade e enviar evidências quando houver risco.', lastFeedback: 'Boa percepção quando há relatório pós-incidente.', regionRisk: 'Estável', regionScore: 13, userImpact: 'Baixo: operação normal.' },
    { id: 6, providerId: 3, providerName: 'SinalNet Empresas', regionId: 7, regionName: 'Unimar', name: 'Condomínios Universitários', customerType: 'Condomínio', clients: 420, priority: 'P2', satisfaction: 79, channel: 'Portal do cliente', promise: 'Evitar surpresa em picos de uso noturno.', lastFeedback: 'Síndicos solicitam previsão de estabilidade por período.', regionRisk: 'Estável', regionScore: 30, userImpact: 'Baixo: monitoramento preventivo.' }
  ],
  autonomousInsights: [
    { id: 1, providerId: 1, providerName: 'Fibra Mais Marília', regionId: 1, regionName: 'Sul 4', source: 'Clima + histórico interno', eventType: 'weather', severity: 'Crítico', confidence: 89, title: 'Chuva e reincidência elevam risco no Sul 4', evidence: 'Rota sensível a solo encharcado, 7 reportes recentes e estabilidade abaixo de 60%.', recommendation: 'Acionar equipe, validar rota alternativa e comunicar usuários residenciais antes do pico noturno.', audience: 'provider' },
    { id: 2, providerId: 2, providerName: 'Conecta Oeste', regionId: 2, regionName: 'Oeste 2', source: 'Evento urbano', eventType: 'works', severity: 'Crítico', confidence: 84, title: 'Obra urbana próxima à CTO Oeste 2', evidence: 'Evento externo localizado próximo à rota subterrânea e incidente físico já reportado.', recommendation: 'Conferir integridade da CTO, isolar trecho e enviar comunicado com previsão de deslocamento.', audience: 'provider' },
    { id: 3, providerId: 2, providerName: 'Conecta Oeste', regionId: 3, regionName: 'Norte 1', source: 'Reportes colaborativos', eventType: 'reports', severity: 'Atenção', confidence: 76, title: 'Crescimento de reportes em clientes empresariais', evidence: 'Comércios do Norte 1 indicam instabilidade intermitente em janela comercial.', recommendation: 'Executar teste de rota e priorizar comunicação para clientes com operação crítica.', audience: 'customer' }
  ]
};

const titles = {
  dashboardView: ['Painel principal', 'Monitoramento em tempo real das áreas de risco da rede'],
  executiveView: ['Resumo executivo', 'Visão consolidada da operação e dos riscos da rede'],
  providerView: ['Provedores', 'Carteira da Interfocus, SLA dos provedores e regiões sob risco'],
  customerView: ['Usuários finais', 'Impacto percebido pelos clientes dos provedores e comunicação preventiva'],
  alertsView: ['Alertas', 'Ocorrências priorizadas por severidade e previsão de impacto'],
  analyticsView: ['Score e análise', 'Classificação de risco com base em sinais internos e externos'],
  operationView: ['Ordens de serviço', 'Acompanhamento operacional das equipes e ações técnicas'],
  communicationView: ['Comunicação', 'Comunicação preventiva para clientes sob risco'],
  reportView: ['Reportar incidente', 'Interface colaborativa para usuários e técnicos'],
  settingsView: ['Configurações', 'Parâmetros operacionais do NetAlert']
};

function calculateScore(region) {
  const breakdown = calculateScoreBreakdown(region);
  return Math.min(100, Math.round(
    breakdown.stability
    + breakdown.internal
    + breakdown.external
    + breakdown.reports
    + breakdown.clients
  ));
}

function calculateScoreBreakdown(region) {
  const stability = Math.max(0, 100 - region.online) * 0.30;
  const internal = Number(region.internal || 0) * 0.62;
  const external = (Number(region.weather || 0) + Number(region.external || 0)) * 0.40;
  const reports = Number(region.reports || 0) * 3.0;
  const clients = Math.min(15, Number(region.affectedClients || 0) / 100);

  return {
    stability: Math.round(stability),
    internal: Math.round(internal),
    external: Math.round(external),
    reports: Math.round(reports),
    clients: Math.round(clients)
  };
}

function getRisk(score) {
  if (score >= state.criticalLimit) return 'Crítico';
  if (score >= state.warningLimit) return 'Atenção';
  return 'Estável';
}

function getBadgeClass(risk) {
  if (risk === 'Crítico') return 'critical';
  if (risk === 'Atenção') return 'warning';
  return 'stable';
}

function getRiskColor(risk) {
  if (risk === 'Crítico') return '#ef4444';
  if (risk === 'Atenção') return '#f59e0b';
  return '#22c55e';
}

function enrich(region) {
  const score = calculateScore(region);
  const risk = getRisk(score);
  const scoreBreakdown = calculateScoreBreakdown(region);
  return { ...region, score, risk, scoreBreakdown };
}

function getRegionRisk(regionId) {
  const region = state.regions.find(item => item.id === regionId);
  return region ? enrich(region) : null;
}

function getProviderImpact(provider) {
  const segments = state.customerSegments.filter(segment => segment.providerId === provider.id);
  const monitoredRegionIds = new Set(segments.map(segment => segment.regionId));
  const regions = [...monitoredRegionIds]
    .map(regionId => getRegionRisk(regionId))
    .filter(Boolean);
  const riskyRegionIds = new Set(regions.filter(region => region.risk !== 'Estável').map(region => region.id));
  const clientsAtRisk = segments
    .filter(segment => riskyRegionIds.has(segment.regionId))
    .reduce((sum, segment) => sum + segment.clients, 0);
  const averageRiskScore = regions.length
    ? Math.round(regions.reduce((sum, region) => sum + region.score, 0) / regions.length)
    : provider.averageRiskScore || 0;
  const topRegion = regions.sort((a, b) => b.score - a.score)[0];

  return {
    segments,
    clientsAtRisk,
    averageRiskScore,
    monitoredRegions: monitoredRegionIds.size || provider.monitoredRegions,
    topRegion
  };
}

function getSegmentRisk(segment) {
  const region = getRegionRisk(segment.regionId);
  if (!region) {
    return {
      risk: segment.regionRisk || 'Estável',
      score: segment.regionScore || 0,
      eta: '-',
      action: 'Manter acompanhamento preventivo.'
    };
  }

  return {
    risk: region.risk,
    score: region.score,
    eta: region.eta,
    action: region.customerNextAction || getRecommendedAction(region)
  };
}

function showToast(title, text) {
  const toast = document.getElementById('toast');
  document.getElementById('toastTitle').textContent = title;
  document.getElementById('toastText').textContent = text;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3200);
}

function initMap() {
  if (state.map) return;

  state.map = L.map('networkMap', {
    center: MARILIA_CENTER,
    zoom: 13,
    zoomControl: true
  });

  // Base escura com contraste melhor para vias e áreas urbanas.
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png', {
    maxZoom: 20,
    subdomains: 'abcd',
    detectRetina: true,
    attribution: '&copy; OpenStreetMap &copy; CARTO'
  }).addTo(state.map);

  // Camada de rótulos para manter nomes de ruas e bairros legíveis.
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png', {
    maxZoom: 20,
    subdomains: 'abcd',
    pane: 'overlayPane',
    detectRetina: true,
    attribution: '&copy; OpenStreetMap &copy; CARTO'
  }).addTo(state.map);

  state.fiberLayer = L.layerGroup().addTo(state.map);
  state.circlesLayer = L.layerGroup().addTo(state.map);
  state.markersLayer = L.layerGroup().addTo(state.map);
  state.labelLayer = L.layerGroup().addTo(state.map);
  state.crewsLayer = L.layerGroup().addTo(state.map);
  state.eventsLayer = L.layerGroup().addTo(state.map);
  state.assetsLayer = L.layerGroup().addTo(state.map);
  state.weatherRiskLayer = L.layerGroup().addTo(state.map);

  setTimeout(() => state.map.invalidateSize(), 200);
  setTimeout(fitMapToRegions, 220);
}

function fitMapToRegions() {
  if (!state.map || !state.regions.length) return;
  const bounds = L.latLngBounds(state.regions.map(region => [region.lat, region.lng]));
  state.map.fitBounds(bounds.pad(0.2), { maxZoom: 13 });
}

function createMarkerIcon(risk) {
  const className = getBadgeClass(risk);
  const icon = risk === 'Crítico'
    ? 'fa-triangle-exclamation'
    : risk === 'Atenção'
      ? 'fa-bell'
      : 'fa-check';

  return L.divIcon({
    html: `<div class="risk-marker ${className}"><i class="fa-solid ${icon}"></i></div>`,
    className: '',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18]
  });
}

function buildPopup(region) {
  const assignedCrew = state.crews.find(crew => crew.target === region.name);
  return `
    <div class="popup-title">
      <strong>${region.name}</strong>
      <span class="badge ${getBadgeClass(region.risk)}">${region.risk}</span>
    </div>
    <div class="popup-text">
      <p><strong>Bairro:</strong> ${region.neighborhood}</p>
      <p><strong>Causa provável:</strong> ${region.cause || region.incident}</p>
      <div class="popup-grid">
        <div class="popup-metric"><b>${region.score}/100</b>Score</div>
        <div class="popup-metric"><b>${region.online}%</b>Estabilidade</div>
        <div class="popup-metric"><b>${region.affectedClients}</b>Clientes sob risco</div>
        <div class="popup-metric"><b>${assignedCrew?.id || 'A definir'}</b>Equipe</div>
      </div>
      <p><strong>SLA:</strong> ${region.sla}</p>
      <p><strong>Prioridade:</strong> ${region.priority} • <strong>Previsão:</strong> ${region.eta}</p>
    </div>
    <button class="popup-btn" onclick="analyzeRegion('${region.name}')">Analisar região</button>
  `;
}

function createAssetIcon(type) {
  const icon = type === 'POP' ? 'fa-tower-broadcast' : 'fa-boxes-stacked';
  return L.divIcon({
    html: `<div class="asset-marker ${type.toLowerCase()}"><i class="fa-solid ${icon}"></i></div>`,
    className: '',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -16]
  });
}

function renderNetworkAssets() {
  if (!state.assetsLayer) return;
  state.assetsLayer.clearLayers();

  state.networkAssets.forEach(asset => {
    L.marker([asset.lat, asset.lng], { icon: createAssetIcon(asset.type) })
      .bindPopup(`
        <div class="popup-title"><strong>${asset.name}</strong><span class="badge stable">${asset.type}</span></div>
        <div class="popup-text">
          <p><strong>ID:</strong> ${asset.id}</p>
          <p><strong>Status:</strong> ${asset.status}</p>
        </div>
      `)
      .addTo(state.assetsLayer);
  });
}

function renderWeatherRiskLayer() {
  if (!state.weatherRiskLayer) return;
  state.weatherRiskLayer.clearLayers();
  if (!state.weather) return;

  const weatherRisk = calculateWeatherRisk(state.weather);
  if (weatherRisk.label === 'Baixo') return;

  state.regions
    .filter(region => region.sensitiveWeather)
    .forEach(region => {
      L.circle([region.lat, region.lng], {
        radius: weatherRisk.label === 'Alto' ? 900 : 620,
        color: '#38bdf8',
        fillColor: '#0ea5e9',
        fillOpacity: weatherRisk.label === 'Alto' ? 0.18 : 0.10,
        weight: 2,
        opacity: 0.65,
        className: 'weather-risk-circle'
      }).addTo(state.weatherRiskLayer);
    });
}

function getRegionByName(regionName) {
  return state.regions.find(region => region.name === regionName);
}

function getRecommendedAction(region) {
  if (region.risk === 'Crítico') return 'Priorizar equipe em campo, isolar trecho afetado e disparar comunicação preventiva imediata.';
  if (region.risk === 'Atenção') return 'Manter equipe de prontidão, reforçar monitoramento e atualizar clientes sob risco.';
  return 'Manter monitoramento contínuo com operação estável.';
}

function renderRegionDetail(regionName) {
  const panel = document.getElementById('regionDetailPanel');
  if (!panel) return;

  const target = (regionName ? getRegionByName(regionName) : state.regions.find(region => region.id === state.selectedRegionId)) || state.regions[0];
  const region = enrich(target);
  const assignedCrew = state.crews.find(crew => crew.target === region.name);
  const weatherRisk = state.weather ? calculateWeatherRisk(state.weather).label : 'Baixo';
  state.selectedRegionId = region.id;

  panel.innerHTML = `
    <article class="region-detail-card">
      <div class="region-detail-head">
        <div>
          <h4>${region.name}</h4>
          <p>${region.neighborhood}</p>
        </div>
        <span class="badge ${getBadgeClass(region.risk)}">${region.risk}</span>
      </div>
      <div class="region-detail-grid">
        <div><small>Score de risco</small><strong>${region.score}/100</strong></div>
        <div><small>Clientes sob risco</small><strong>${region.affectedClients}</strong></div>
        <div><small>SLA</small><strong>${region.sla}</strong></div>
        <div><small>Prioridade</small><strong>${region.priority}</strong></div>
        <div><small>Equipe designada</small><strong>${assignedCrew?.id || 'A definir'}</strong></div>
        <div><small>Normalização estimada</small><strong>${region.eta}</strong></div>
      </div>
      <div class="region-detail-section">
        <strong>Causa provável</strong>
        <p>${region.cause || region.incident}</p>
        <strong>Fatores externos</strong>
        <p>${(region.externalFactors || []).join(', ') || 'Sem fatores externos relevantes.'}</p>
        <strong>Ação recomendada</strong>
        <p>${getRecommendedAction(region)}</p>
        <strong>Previsão autônoma</strong>
        <p>${region.impactSummary || 'Sem tendência relevante neste momento.'}</p>
      </div>
      <div class="region-detail-section">
        <strong>Score de risco (quebra)</strong>
        <p>Estabilidade da rede: +${region.scoreBreakdown.stability}</p>
        <p>Histórico/falha interna: +${region.scoreBreakdown.internal}</p>
        <p>Clima/eventos externos: +${region.scoreBreakdown.external}</p>
        <p>Reportes de usuários: +${region.scoreBreakdown.reports}</p>
        <p>Criticidade de clientes: +${region.scoreBreakdown.clients}</p>
        <p>Risco climático atual: <b>${weatherRisk}</b></p>
        <p>Horizonte previsto: <b>${region.predictionHorizon || '24-72 horas'}</b></p>
        <p>Ação para provedor: ${region.providerNextAction || getRecommendedAction(region)}</p>
        <p>Ação para usuário final: ${region.customerNextAction || 'Manter status público atualizado.'}</p>
      </div>
    </article>
  `;
}

function renderFiberRoutes() {
  if (!state.fiberLayer) return;

  state.fiberLayer.clearLayers();

  const routes = [
    { from: 'Centro', to: 'Sul 4', status: 'critical', capacity: '42% capacidade' },
    { from: 'Centro', to: 'Oeste 2', status: 'critical', capacity: '55% capacidade' },
    { from: 'Centro', to: 'Norte 1', status: 'warning', capacity: '71% capacidade' },
    { from: 'Norte 1', to: 'Norte 2', status: 'warning', capacity: '76% capacidade' },
    { from: 'Norte 2', to: 'Vale Verde', status: 'normal', capacity: '96% capacidade' },
    { from: 'Centro', to: 'Unimar', status: 'normal', capacity: '91% capacidade' },
    { from: 'Oeste 2', to: 'Unimar', status: 'warning', capacity: '68% capacidade' },
    { from: 'Sul 4', to: 'Unimar', status: 'critical', capacity: '39% capacidade' }
  ];

  routes.forEach(route => {
    const from = state.regions.find(region => region.name === route.from);
    const to = state.regions.find(region => region.name === route.to);
    if (!from || !to) return;

    const midLat = (from.lat + to.lat) / 2 + 0.004;
    const midLng = (from.lng + to.lng) / 2 - 0.003;
    const points = [[from.lat, from.lng], [midLat, midLng], [to.lat, to.lng]];

    const isAlert = route.status === 'critical';
    const isWarning = route.status === 'warning';
    const coreColor = isAlert ? '#fb923c' : isWarning ? '#facc15' : '#67e8f9';
    const glowColor = isAlert ? '#ef4444' : isWarning ? '#f59e0b' : '#38bdf8';

    L.polyline(points, {
      color: glowColor,
      weight: isAlert ? 18 : 15,
      opacity: isAlert ? 0.26 : 0.18,
      className: isAlert ? 'segment-alert' : 'fiber-glow',
      interactive: false
    }).addTo(state.fiberLayer);

    const segment = L.polyline(points, {
      color: coreColor,
      weight: isAlert ? 6 : 4,
      opacity: isAlert ? 0.95 : 0.82,
      className: `${isAlert ? 'segment-alert' : 'segment-normal'} fiber-core`
    }).addTo(state.fiberLayer);

    segment.bindTooltip(`${route.from} → ${route.to}<br>${route.capacity}`, {
      direction: 'top',
      sticky: true,
      opacity: 0.92
    });
  });

  const center = state.regions.find(region => region.name === 'Centro');
  if (center) {
    L.circle([center.lat, center.lng], {
      radius: 290,
      color: '#67e8f9',
      fillColor: '#0ea5e9',
      fillOpacity: 0.16,
      weight: 2
    }).addTo(state.fiberLayer);
  }
}

function createNetworkLabel(region) {
  return L.divIcon({
    html: `<div class="network-label">${region.neighborhood}<span>${region.online}% online</span></div>`,
    className: '',
    iconSize: [128, 42],
    iconAnchor: [-12, 48]
  });
}

function renderMapLabels() {
  if (!state.labelLayer) return;

  state.labelLayer.clearLayers();

  state.regions
    .filter(region => ['Vale Verde', 'Norte 2', 'Centro', 'Unimar'].includes(region.name))
    .forEach(region => {
      L.marker([region.lat, region.lng], {
        icon: createNetworkLabel(region),
        interactive: false
      }).addTo(state.labelLayer);
    });
}

function renderMapAlertPanel() {
  const box = document.getElementById('mapAlertList');
  if (!box) return;

  const active = state.regions
    .map(enrich)
    .filter(region => region.risk === 'Crítico')
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  box.innerHTML = active.length ? active.map(region => {
    const iconClass = region.risk === 'Crítico' ? 'fa-triangle-exclamation' : 'fa-circle-exclamation';
    const colorClass = region.risk === 'Crítico' ? 'critical-dot' : 'warning-dot';

    return `
      <article class="map-alert-mini" onclick="openRegionDetail('${region.name}')">
        <i class="fa-solid ${iconClass}" style="color: ${getRiskColor(region.risk)};"></i>
        <div>
          <strong>Região: ${region.name}</strong>
          <span>${region.incident}</span>
          <small>Previsão: ${region.eta} • Score ${region.score}</small>
        </div>
      </article>
    `;
  }).join('') : '<p class="muted">Nenhum alerta ativo.</p>';
}



function createCrewIcon() {
  return L.divIcon({
    html: '<div class="crew-marker"><i class="fa-solid fa-truck"></i></div>',
    className: '',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -18]
  });
}

function createEventIcon(type) {
  const icon = type === 'weather' ? 'fa-cloud-rain' : type === 'works' ? 'fa-road-barrier' : 'fa-bolt';
  return L.divIcon({
    html: `<div class="event-marker ${type}"><i class="fa-solid ${icon}"></i></div>`,
    className: '',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18]
  });
}

function renderCrews() {
  if (!state.crewsLayer) return;
  state.crewsLayer.clearLayers();

  state.crews.forEach(crew => {
    L.marker([crew.lat, crew.lng], { icon: createCrewIcon() })
      .bindPopup(`
        <div class="popup-title"><strong>${crew.id}</strong><span class="badge stable">Equipe</span></div>
        <div class="popup-text">
          <p><strong>${crew.name}</strong></p>
          <p>Status: ${crew.status}</p>
          <p>Destino: ${crew.target}</p>
        </div>
      `)
      .addTo(state.crewsLayer);
  });
}

function renderExternalEvents() {
  if (!state.eventsLayer) return;
  state.eventsLayer.clearLayers();

  state.externalEvents.forEach(event => {
    L.marker([event.lat, event.lng], { icon: createEventIcon(event.type) })
      .bindPopup(`
        <div class="popup-title"><strong>${event.title}</strong><span class="badge warning">Externo</span></div>
        <div class="popup-text"><p>${event.description}</p></div>
      `)
      .addTo(state.eventsLayer);
  });
}

function renderMapStatus() {
  const enriched = state.regions.map(enrich);
  const riskyClients = enriched
    .filter(region => region.risk !== 'Estável')
    .reduce((sum, region) => sum + (region.affectedClients || 0), 0);

  const clientsMetric = document.getElementById('mapClientsMetric');
  const crewMetric = document.getElementById('mapCrewMetric');

  if (clientsMetric) clientsMetric.textContent = riskyClients.toLocaleString('pt-BR');
  if (crewMetric) crewMetric.textContent = state.crews.length;
}

function syncLayerVisibility() {
  if (!state.map) return;

  const layerPairs = [
    ['layerFiber', state.fiberLayer],
    ['layerRisk', state.circlesLayer],
    ['layerCrews', state.crewsLayer],
    ['layerEvents', state.eventsLayer],
    ['layerWeatherRisk', state.weatherRiskLayer]
  ];

  layerPairs.forEach(([checkboxId, layer]) => {
    const checkbox = document.getElementById(checkboxId);
    if (!checkbox || !layer) return;

    if (checkbox.checked && !state.map.hasLayer(layer)) {
      layer.addTo(state.map);
    }

    if (!checkbox.checked && state.map.hasLayer(layer)) {
      state.map.removeLayer(layer);
    }
  });
}


function renderMap() {
  initMap();

  state.markersLayer.clearLayers();
  state.circlesLayer.clearLayers();
  renderFiberRoutes();
  renderMapLabels();
  renderCrews();
  renderExternalEvents();
  renderNetworkAssets();
  renderWeatherRiskLayer();
  renderMapAlertPanel();
  renderMapStatus();

  state.regions.map(enrich).forEach(region => {
    const marker = L.marker([region.lat, region.lng], {
      icon: createMarkerIcon(region.risk)
    }).bindPopup(buildPopup(region));

    marker.on('click', () => renderRegionDetail(region.name));

    marker.addTo(state.markersLayer);

    const radius = region.risk === 'Crítico' ? 980 : region.risk === 'Atenção' ? 720 : 420;
    const color = region.risk === 'Crítico' ? '#fb923c' : getRiskColor(region.risk);

    const circle = L.circle([region.lat, region.lng], {
      radius,
      color,
      fillColor: color,
      fillOpacity: region.risk === 'Crítico' ? 0.22 : 0.10,
      weight: region.risk === 'Crítico' ? 3 : 2,
      opacity: region.risk === 'Crítico' ? 0.72 : 0.48,
      className: region.risk === 'Crítico' ? 'risk-circle-critical' : 'risk-circle-warning'
    });

    circle.addTo(state.circlesLayer);
  });

  if (!state.circlesVisible) {
    state.map.removeLayer(state.circlesLayer);
  } else if (!state.map.hasLayer(state.circlesLayer)) {
    state.circlesLayer.addTo(state.map);
  }

  syncLayerVisibility();
}

function renderMetrics(regions) {
  const enriched = regions.map(enrich);
  const critical = enriched.filter(r => r.risk === 'Crítico').length;
  const avg = Math.round(enriched.reduce((sum, r) => sum + r.score, 0) / enriched.length);
  const stability = Math.round(enriched.reduce((sum, r) => sum + r.online, 0) / enriched.length);

  document.getElementById('criticalMetric').textContent = critical;
  document.getElementById('avgScoreMetric').textContent = avg;
  document.getElementById('reportsMetric').textContent = state.reports.length;
  document.getElementById('stabilityMetric').textContent = stability + '%';
  document.getElementById('alertCount').textContent = enriched.filter(r => r.risk !== 'Estável').length + ' ativos';
}

function regionMatchesFilters(region) {
  const search = document.getElementById('searchRegion')?.value.toLowerCase() || '';
  const filter = document.getElementById('filterRisk')?.value || 'all';
  const e = enrich(region);
  const text = `${region.name} ${region.neighborhood} ${region.incident}`.toLowerCase();
  return text.includes(search) && (filter === 'all' || e.risk === filter);
}

function renderAlerts() {
  const filtered = state.regions.map(enrich).filter(r => regionMatchesFilters(r)).sort((a,b) => b.score - a.score);
  const active = filtered.filter(r => r.risk !== 'Estável');
  const containers = [document.getElementById('alertList'), document.getElementById('fullAlertList')].filter(Boolean);

  containers.forEach(container => {
    container.innerHTML = active.length ? active.map(region => `
      <article class="alert-row" onclick="openRegionDetail('${region.name}')">
        <div class="alert-row-head">
          <div>
            <h4>${region.name}</h4>
            <p>${region.neighborhood}</p>
          </div>
          <span class="badge ${getBadgeClass(region.risk)}">${region.risk}</span>
        </div>
        <p>${region.incident}</p>
        <p><strong>Score:</strong> ${region.score}/100 • <strong>Previsão:</strong> ${region.eta} • <strong>Online:</strong> ${region.online}%</p>
        <button class="mini-btn" onclick="prioritize('${region.name}')" style="margin-top: 10px;">Priorizar equipe</button>
      </article>
    `).join('') : '<p class="muted">Nenhum alerta encontrado com os filtros atuais.</p>';
  });
}

function renderRecommendations() {
  const box = document.getElementById('recommendations');
  const top = state.regions.map(enrich).sort((a,b) => b.score - a.score).slice(0,3);

  box.innerHTML = top.map((region, index) => {
    const action = region.risk === 'Crítico'
      ? 'Enviar equipe técnica imediatamente, comunicar clientes impactados e verificar rota de fibra.'
      : region.risk === 'Atenção'
        ? 'Monitorar por 30 minutos, validar reportes e preparar equipe de contingência.'
        : 'Manter monitoramento automático sem ação imediata.';

    return `
      <div class="recommend-card">
        <strong>${index + 1}. ${region.name} — ${region.risk}</strong>
        <p>${action}</p>
        <p><strong>${region.affectedClients} clientes sob risco</strong> • ${region.sla} • ${region.priority}</p>
      </div>
    `;
  }).join('');
}

function renderRegions() {
  const list = document.getElementById('regionList');
  if (!list) return;

  list.innerHTML = state.regions.map(enrich).sort((a,b) => b.score - a.score).map(region => `
    <article class="region-row">
      <div class="region-row-head">
        <div>
          <h4>${region.name}</h4>
          <p>${region.neighborhood}</p>
        </div>
        <span class="badge ${getBadgeClass(region.risk)}">${region.risk}</span>
      </div>
      <p>${region.incident}</p>
      <p>Score ${region.score}/100 • Online ${region.online}% • Reportes ${region.reports} • Clima ${region.weather}</p>
    </article>
  `).join('');
}

function renderChart() {
  const chart = document.getElementById('riskChart');
  if (!chart) return;

  chart.innerHTML = state.regions.map(enrich).sort((a,b) => b.score - a.score).map(region => `
    <div class="bar-row">
      <div class="bar-label">${region.name}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${region.score}%"></div></div>
      <div class="bar-value">${region.score}</div>
    </div>
  `).join('');
}

function renderReportOptions() {
  const select = document.getElementById('reportRegion');
  if (!select) return;
  select.innerHTML = state.regions.map(r => `<option>${r.name}</option>`).join('');
}

function renderReports() {
  const list = document.getElementById('reportsList');
  if (!list) return;

  list.innerHTML = state.reports.length ? state.reports.slice().reverse().map(report => `
    <article class="report-row">
      <div class="alert-row-head">
        <div>
          <h4>${report.region} • ${report.incident}</h4>
          <p>${report.details || 'Sem detalhes adicionais.'}</p>
        </div>
        <span class="badge warning">${report.time}</span>
      </div>
      <p><strong>Identificação:</strong> ${report.contract}</p>
    </article>
  `).join('') : '<p class="muted">Nenhum reporte recebido.</p>';
}

function renderExecutiveSummary() {
  const box = document.getElementById('executiveMetrics');
  const topRisks = document.getElementById('executiveTopRisks');
  if (!box || !topRisks) return;

  const enriched = state.regions.map(enrich);
  const criticalRegions = enriched.filter(region => region.risk === 'Crítico');
  const riskyRegions = enriched.filter(region => region.risk !== 'Estável');
  const riskyClients = riskyRegions.reduce((sum, region) => sum + region.affectedClients, 0);
  const avgOnline = Math.round(enriched.reduce((sum, region) => sum + region.online, 0) / enriched.length);
  const slaRisk = enriched.filter(region => region.sla.includes('risco')).length;
  const avgEta = riskyRegions.length ? riskyRegions.map(region => region.eta).join(' • ') : 'Sem risco imediato';

  const cards = [
    ['Disponibilidade geral', `${avgOnline}%`],
    ['Regiões críticas', `${criticalRegions.length}`],
    ['Clientes sob risco', riskyClients.toLocaleString('pt-BR')],
    ['Chamados ativos', `${state.reports.length}`],
    ['Equipes em campo', `${state.crews.length}`],
    ['SLA em risco', `${slaRisk}`],
    ['Eventos externos', `${state.externalEvents.length}`],
    ['Normalização estimada', avgEta]
  ];

  box.innerHTML = cards.map(([label, value]) => `
    <article class="metric-card">
      <strong>${value}</strong>
      <span>${label}</span>
    </article>
  `).join('');

  topRisks.innerHTML = enriched
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(region => `
      <article class="region-row" onclick="openRegionDetail('${region.name}')">
        <div class="region-row-head">
          <div>
            <h4>${region.name}</h4>
            <p>${region.neighborhood}</p>
          </div>
          <span class="badge ${getBadgeClass(region.risk)}">${region.risk}</span>
        </div>
        <p><strong>Score ${region.score}</strong> • ${region.cause || region.incident}</p>
      </article>
    `).join('');
}

function renderProviders() {
  const portfolio = document.getElementById('providerPortfolio');
  const matrix = document.getElementById('providerRiskMatrix');
  if (!portfolio || !matrix) return;

  portfolio.innerHTML = state.providers.map(provider => {
    const impact = getProviderImpact(provider);
    const statusClass = impact.clientsAtRisk > 700 ? 'critical' : impact.clientsAtRisk > 0 ? 'warning' : 'stable';
    const topRegionText = impact.topRegion
      ? `${impact.topRegion.name} • ${impact.topRegion.risk} • score ${impact.topRegion.score}`
      : 'Sem região crítica';

    return `
      <article class="provider-card">
        <div class="provider-head">
          <div>
            <h4>${provider.name}</h4>
            <p>${provider.operationProfile} • ${provider.city}</p>
          </div>
          <span class="badge ${statusClass}">${provider.status}</span>
        </div>
        <div class="provider-metrics">
          <div><strong>${provider.totalClients.toLocaleString('pt-BR')}</strong><span>clientes</span></div>
          <div><strong>${impact.clientsAtRisk.toLocaleString('pt-BR')}</strong><span>sob risco</span></div>
          <div><strong>${provider.slaTarget}</strong><span>SLA alvo</span></div>
          <div><strong>${impact.averageRiskScore}</strong><span>score médio</span></div>
        </div>
        <p><strong>Plano:</strong> ${provider.plan}</p>
        <p><strong>NOC:</strong> ${provider.nocContact}</p>
        <p><strong>Risco principal:</strong> ${topRegionText}</p>
      </article>
    `;
  }).join('');

  matrix.innerHTML = state.providers.map(provider => {
    const impact = getProviderImpact(provider);
    const topRegion = impact.topRegion;
    const action = topRegion?.providerNextAction || 'Manter monitoramento preventivo e rotina de coleta automática.';
    const risk = topRegion?.risk || 'Estável';

    return `
      <article class="matrix-row">
        <div>
          <span class="matrix-kicker">${provider.name}</span>
          <h4>${topRegion ? topRegion.name : 'Operação normal'}</h4>
          <p>${action}</p>
        </div>
        <div class="matrix-meta">
          <span class="badge ${getBadgeClass(risk)}">${risk}</span>
          <strong>${impact.clientsAtRisk.toLocaleString('pt-BR')}</strong>
          <small>usuários sob risco</small>
        </div>
      </article>
    `;
  }).join('');
}

function renderCustomerImpact() {
  const list = document.getElementById('customerImpactList');
  const promise = document.getElementById('customerPromisePanel');
  const status = document.getElementById('publicStatusPreview');
  if (!list || !promise || !status) return;

  const sortedSegments = state.customerSegments
    .map(segment => ({ ...segment, liveRisk: getSegmentRisk(segment) }))
    .sort((a, b) => b.liveRisk.score - a.liveRisk.score || b.clients - a.clients);

  list.innerHTML = sortedSegments.map(segment => `
    <article class="customer-impact-row">
      <div class="customer-impact-head">
        <div>
          <h4>${segment.name}</h4>
          <p>${segment.providerName} • ${segment.customerType} • ${segment.regionName}</p>
        </div>
        <span class="badge ${getBadgeClass(segment.liveRisk.risk)}">${segment.liveRisk.risk}</span>
      </div>
      <div class="customer-impact-metrics">
        <span><b>${segment.clients.toLocaleString('pt-BR')}</b> usuários</span>
        <span><b>${segment.satisfaction}%</b> satisfação</span>
        <span><b>${segment.channel}</b> canal</span>
      </div>
      <p>${segment.userImpact}</p>
      <p><strong>Promessa:</strong> ${segment.promise}</p>
      <p><strong>Feedback:</strong> ${segment.lastFeedback}</p>
    </article>
  `).join('');

  const promises = [
    ['Prever', 'Cruzar clima, obras, energia, reportes e histórico antes da queda virar crise.'],
    ['Priorizar', 'Separar impacto residencial, empresarial e condomínio para acionar a equipe certa.'],
    ['Comunicar', 'Mandar aviso simples, honesto e com previsão para reduzir chamados repetidos.']
  ];

  promise.innerHTML = promises.map(([title, text]) => `
    <div class="promise-card">
      <strong>${title}</strong>
      <p>${text}</p>
    </div>
  `).join('');

  const topSegment = sortedSegments[0];
  status.innerHTML = topSegment ? `
    <span class="status-kicker">Prévia do portal do cliente</span>
    <h4>${topSegment.regionName}: ${topSegment.liveRisk.risk}</h4>
    <p>Estamos acompanhando uma possível instabilidade para ${topSegment.name}. ${topSegment.liveRisk.action}</p>
    <div class="public-status-footer">
      <span>Previsão: ${topSegment.liveRisk.eta}</span>
      <span>Canal: ${topSegment.channel}</span>
    </div>
  ` : '<p class="muted">Nenhum segmento cadastrado.</p>';
}

function renderAutonomousInsights() {
  const box = document.getElementById('autonomousInsights');
  if (!box) return;

  box.innerHTML = state.autonomousInsights.length ? state.autonomousInsights.map(insight => `
    <article class="insight-card">
      <div class="insight-head">
        <div>
          <span>${insight.source}</span>
          <h4>${insight.title}</h4>
        </div>
        <span class="badge ${getBadgeClass(insight.severity)}">${insight.confidence}%</span>
      </div>
      <p><strong>${insight.providerName}</strong> • ${insight.regionName} • audiência ${insight.audience === 'provider' ? 'provedor' : 'usuário final'}</p>
      <p>${insight.evidence}</p>
      <p><strong>Ação sugerida:</strong> ${insight.recommendation}</p>
    </article>
  `).join('') : '<p class="muted">Nenhum insight autônomo disponível.</p>';
}

function renderServiceOrders() {
  const list = document.getElementById('serviceOrdersList');
  if (!list) return;

  list.innerHTML = state.serviceOrders.map(order => `
    <article class="region-row">
      <div class="region-row-head">
        <div>
          <h4>${order.id} • ${order.region}</h4>
          <p>${order.cause}</p>
        </div>
        <span class="badge ${order.priority === 'P1' ? 'critical' : order.priority === 'P2' ? 'warning' : 'stable'}">${order.priority}</span>
      </div>
      <p><strong>Equipe:</strong> ${order.teamId} • <strong>SLA:</strong> ${order.sla}</p>
      <p><strong>Status:</strong> ${order.status} • <strong>Previsão:</strong> ${order.eta}</p>
      <select class="select-input" onchange="updateServiceOrderStatus('${order.id}', this.value)">
        ${['Aberta', 'Equipe acionada', 'Em deslocamento', 'Em atendimento', 'Resolvida'].map(status => `<option value="${status}" ${order.status === status ? 'selected' : ''}>${status}</option>`).join('')}
      </select>
    </article>
  `).join('');
}

function buildCommunicationMessage(region, audience = 'customer') {
  if (audience === 'provider') {
    return `Alerta NetAlert para ${region.name} (${region.neighborhood}). Incidente provável: ${region.incident}. Prioridade ${region.priority}, score ${region.score}/100 e ${region.affectedClients} clientes sob risco. Próxima ação: ${region.providerNextAction || getRecommendedAction(region)}`;
  }

  return `Identificamos risco de instabilidade na região ${region.neighborhood}. Nossa equipe já está acompanhando a situação de forma preventiva. Possível impacto: ${region.incident}. Previsão estimada: ${region.eta}. Acompanhe novas atualizações pelo app ou portal do cliente.`;
}

function renderCommunicationOptions() {
  const select = document.getElementById('communicationRegion');
  if (!select) return;

  const regions = state.regions.map(enrich).filter(region => region.risk !== 'Estável');
  select.innerHTML = regions.map(region => `<option value="${region.name}">${region.name} • ${region.risk}</option>`).join('');

  const message = document.getElementById('communicationMessage');
  if (regions.length && message && !message.value.trim()) {
    const region = getRegionByName(regions[0].name);
    if (region) message.value = buildCommunicationMessage(enrich(region));
  }
}

function renderCommunicationHistory() {
  const list = document.getElementById('communicationsHistory');
  if (!list) return;

  list.innerHTML = state.communications.length
    ? state.communications.slice().reverse().map(item => `
      <article class="report-row">
        <div class="alert-row-head">
          <div>
            <h4>${item.region}</h4>
            <p>${item.message}</p>
          </div>
          <span class="badge stable">${item.time}</span>
        </div>
        <p><strong>Canais:</strong> ${item.channels.join(', ')}</p>
      </article>
    `).join('')
    : '<p class="muted">Nenhum comunicado enviado até o momento.</p>';
}

async function loadInitialDataFromApi() {
  try {
    const [regions, reports, serviceOrders, communications, summary, weather] = await Promise.all([
      apiRequest('/regions'),
      apiRequest('/reports'),
      apiRequest('/service-orders'),
      apiRequest('/communications'),
      apiRequest('/executive-summary'),
      apiRequest('/weather')
    ]);

    state.regions = regions.map(regionFromApi);
    state.reports = reports.map(item => ({
      region: state.regions.find(region => region.id === item.region_id)?.name || `Região ${item.region_id}`,
      incident: item.incident,
      contract: item.contract,
      details: item.details,
      time: new Date(item.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    }));
    state.serviceOrders = serviceOrders.map(item => ({
      id: item.id,
      region: item.region_name,
      priority: item.priority,
      teamId: item.team,
      status: item.status,
      cause: item.cause,
      eta: item.eta,
      sla: item.sla
    }));
    state.communications = communications.map(item => ({
      region: item.region_name,
      message: item.message,
      channels: [item.channel],
      time: new Date(item.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    }));
    state.weather = {
      time: weather.updated_at,
      temperature_2m: weather.temperature,
      precipitation: weather.precipitation,
      weather_code: weather.weather_code,
      wind_speed_10m: weather.wind_speed
    };
    state.executiveSummary = summary;

    const weatherRisk = calculateWeatherRisk(state.weather);
    updateWeatherUI(state.weather, weatherRisk);

    try {
      const [providers, customerImpact, autonomousInsights, teams, externalEvents] = await Promise.all([
        apiRequest('/providers'),
        apiRequest('/customer-impact'),
        apiRequest('/autonomous-insights'),
        apiRequest('/teams'),
        apiRequest('/external-events')
      ]);
      state.providers = providers.map(providerFromApi);
      state.customerSegments = customerImpact.map(customerSegmentFromApi);
      state.autonomousInsights = autonomousInsights.map(insightFromApi);
      state.crews = teams.map(item => ({
        id: item.code,
        name: item.name,
        status: item.status,
        lat: item.latitude,
        lng: item.longitude,
        target: item.target_region
      }));
      state.externalEvents = externalEvents.map(item => ({
        id: `EV-${String(item.id).padStart(2, '0')}`,
        type: item.type,
        title: item.title,
        lat: item.latitude,
        lng: item.longitude,
        description: item.description
      }));
    } catch (extraError) {
      console.warn('Dados de produto indisponíveis, mantendo fallback local.', extraError);
    }
  } catch (error) {
    console.warn('API offline, mantendo fallback local.', error);
  }
}

function renderAll() {
  renderMetrics(state.regions);
  renderAlerts();
  renderMap();
  renderRecommendations();
  renderRegions();
  renderChart();
  renderReportOptions();
  renderReports();
  renderExecutiveSummary();
  renderProviders();
  renderCustomerImpact();
  renderAutonomousInsights();
  renderServiceOrders();
  renderCommunicationOptions();
  renderCommunicationHistory();
  renderRegionDetail();
}

function setView(viewId) {
  document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
  document.getElementById(viewId).classList.add('active');

  document.querySelectorAll('.nav-btn[data-view]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === viewId);
  });

  state.currentView = viewId;
  const [title, subtitle] = titles[viewId];
  document.getElementById('viewTitle').textContent = title;
  document.getElementById('viewSubtitle').textContent = subtitle;

  renderAll();

  if (viewId === 'dashboardView' && state.map) {
    setTimeout(() => state.map.invalidateSize(), 150);
  }
}

async function prioritize(regionName) {
  const region = getRegionByName(regionName);
  if (!region) return;

  region.priority = 'P1';
  region.sla = 'SLA em risco';

  try {
    const team = state.crews.find(crew => crew.target === regionName) || state.crews[0];
    await apiRequest('/service-orders', {
      method: 'POST',
      body: JSON.stringify({
        region_id: region.id,
        team: team?.id || 'EQ-00',
        cause: region.cause || region.incident
      })
    });
    const serviceOrders = await apiRequest('/service-orders');
    state.serviceOrders = serviceOrders.map(item => ({
      id: item.id,
      region: item.region_name,
      priority: item.priority,
      teamId: item.team,
      status: item.status,
      cause: item.cause,
      eta: item.eta,
      sla: item.sla
    }));
  } catch (error) {
    const existing = state.serviceOrders.find(order => order.region === regionName && order.status !== 'Resolvida');
    if (existing) {
      existing.status = 'Equipe acionada';
      existing.priority = 'P1';
      existing.eta = region.eta;
    } else {
      const team = state.crews.find(crew => crew.target === regionName) || state.crews[0];
      state.serviceOrders.push({
        id: `OS-2026-${String(state.serviceOrders.length + 1).padStart(3, '0')}`,
        region: regionName,
        priority: 'P1',
        teamId: team?.id || 'EQ-00',
        status: 'Equipe acionada',
        cause: region.cause || region.incident,
        eta: region.eta,
        sla: region.sla
      });
    }
  }

  renderAll();
  renderRegionDetail(regionName);
  showToast('Equipe priorizada', `Ordem de serviço atualizada para a região ${regionName}.`);
}

async function simulateAnalysis() {
  try {
    const regions = await apiRequest('/regions/recalculate', { method: 'POST' });
    state.regions = regions.map(regionFromApi);
    renderAll();
    showToast('Nova análise concluída', 'Scores recalculados pelo backend operacional.');
  } catch (error) {
    state.regions = state.regions.map(region => {
      const drift = Math.floor(Math.random() * 9) - 4;
      const reportDrift = Math.random() > .72 ? 1 : 0;
      return {
        ...region,
        online: Math.max(45, Math.min(99, region.online + drift)),
        weather: Math.max(2, Math.min(28, region.weather + Math.floor(Math.random() * 7) - 3)),
        reports: Math.max(0, region.reports + reportDrift),
        internal: Math.max(3, Math.min(36, region.internal + Math.floor(Math.random() * 7) - 3)),
        external: Math.max(3, Math.min(30, region.external + Math.floor(Math.random() * 7) - 3)),
        affectedClients: Math.max(20, Math.min(1500, region.affectedClients + Math.floor(Math.random() * 121) - 60))
      };
    });
    renderAll();
    showToast('Nova análise concluída', 'Scores recalculados com fallback local.');
  }
}

async function analyzeRegion(regionName) {
  const region = getRegionByName(regionName);
  if (!region) return;

  showToast('Análise iniciada', `Executando nova análise para a região ${regionName}...`);

  try {
    const regions = await apiRequest('/regions/recalculate', { method: 'POST' });
    state.regions = regions.map(regionFromApi);
  } catch (error) {
    const target = getRegionByName(regionName);
    if (target) {
      const drift = Math.floor(Math.random() * 7) - 3;
      target.online = Math.max(45, Math.min(99, target.online + drift));
      target.weather = Math.max(2, Math.min(28, target.weather + Math.floor(Math.random() * 5) - 2));
      target.internal = Math.max(3, Math.min(36, target.internal + Math.floor(Math.random() * 5) - 2));
      target.external = Math.max(3, Math.min(30, target.external + Math.floor(Math.random() * 5) - 2));
    }
  }

  renderAll();
  renderRegionDetail(regionName);
  if (state.currentView !== 'dashboardView') setView('dashboardView');
  showToast('Análise concluída', `Score e indicadores da região ${regionName} foram atualizados.`);
}


function weatherCodeToInfo(code) {
  const map = {
    0: ['Céu limpo', 'fa-sun'],
    1: ['Predominantemente limpo', 'fa-cloud-sun'],
    2: ['Parcialmente nublado', 'fa-cloud-sun'],
    3: ['Nublado', 'fa-cloud'],
    45: ['Neblina', 'fa-smog'],
    48: ['Neblina com geada', 'fa-smog'],
    51: ['Garoa fraca', 'fa-cloud-rain'],
    53: ['Garoa moderada', 'fa-cloud-rain'],
    55: ['Garoa intensa', 'fa-cloud-rain'],
    61: ['Chuva fraca', 'fa-cloud-rain'],
    63: ['Chuva moderada', 'fa-cloud-showers-heavy'],
    65: ['Chuva forte', 'fa-cloud-showers-heavy'],
    80: ['Pancadas fracas', 'fa-cloud-rain'],
    81: ['Pancadas moderadas', 'fa-cloud-showers-heavy'],
    82: ['Pancadas fortes', 'fa-cloud-showers-heavy'],
    95: ['Tempestade', 'fa-cloud-bolt'],
    96: ['Tempestade com granizo', 'fa-cloud-bolt'],
    99: ['Tempestade forte com granizo', 'fa-cloud-bolt']
  };

  return map[code] || ['Condição variável', 'fa-cloud'];
}

function calculateWeatherRisk(weather) {
  const precipitation = Number(weather.precipitation || 0);
  const wind = Number(weather.wind_speed_10m || 0);
  const code = Number(weather.weather_code || 0);

  let points = 0;
  if (precipitation >= 8) points += 35;
  else if (precipitation >= 3) points += 24;
  else if (precipitation > 0) points += 12;

  if (wind >= 55) points += 30;
  else if (wind >= 35) points += 18;
  else if (wind >= 20) points += 8;

  if ([65, 80, 81, 82, 95, 96, 99].includes(code)) points += 30;
  else if ([51, 53, 55, 61, 63].includes(code)) points += 12;

  if (points >= 55) return { label: 'Alto', points: 18 };
  if (points >= 25) return { label: 'Moderado', points: 10 };
  return { label: 'Baixo', points: 3 };
}

function updateWeatherUI(weather, risk) {
  const [description, icon] = weatherCodeToInfo(weather.weather_code);
  const temp = Math.round(weather.temperature_2m);
  const rain = Number(weather.precipitation || 0).toFixed(1);
  const wind = Math.round(weather.wind_speed_10m || 0);
  const updated = new Date(weather.time).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });

  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  };

  const setIcon = (id) => {
    const element = document.getElementById(id);
    if (element) element.className = `fa-solid ${icon}`;
  };

  setText('weatherTopText', `${description} • ${temp}°C`);
  setText('weatherCondition', description);
  setText('weatherTemp', `${temp}°C`);
  setText('weatherRain', `${rain} mm`);
  setText('weatherWind', `${wind} km/h`);
  setText('weatherRisk', risk.label);
  setText('weatherUpdated', `Atualizado pela API Open-Meteo em ${updated}. Atualização automática a cada ${state.weatherRefreshMinutes} min.`);
  setText('mapWeatherTemp', `${temp}°C`);
  setText('mapWeatherDesc', `${description} • risco ${risk.label.toLowerCase()}`);

  setIcon('weatherTopIcon');
  setIcon('weatherCardIcon');
  setIcon('mapWeatherIcon');

  const weatherCard = document.getElementById('weatherLiveCard');
  if (weatherCard && !document.getElementById('weatherForecastStrip')) {
    weatherCard.insertAdjacentHTML('beforeend', '<div id="weatherForecastStrip" class="weather-forecast-strip"></div>');
  }
  renderWeatherForecastStrip();
}

function renderWeatherForecastStrip() {
  const strip = document.getElementById('weatherForecastStrip');
  if (!strip) return;

  strip.innerHTML = state.weatherForecast.length
    ? state.weatherForecast.map(item => `
      <div class="forecast-item">
        <small>${item.hour}</small>
        <b>${item.temp}°C</b>
        <span>${item.rain}mm</span>
      </div>
    `).join('')
    : '<span class="muted">Previsão horária indisponível.</span>';
}

function applyWeatherToRiskModel(risk) {
  const maxExtra = risk.points;

  state.regions = state.regions.map(region => {
    const weatherWeight = ['Norte 2', 'Vale Verde', 'Norte 1'].includes(region.name)
      ? maxExtra
      : Math.round(maxExtra * 0.65);

    return {
      ...region,
      weather: Math.max(2, Math.min(35, weatherWeight))
    };
  });
}

async function fetchRealtimeWeather() {
  try {
    const weatherData = await apiRequest('/weather');
    const weather = {
      time: weatherData.updated_at,
      temperature_2m: weatherData.temperature,
      precipitation: weatherData.precipitation,
      weather_code: weatherData.weather_code,
      wind_speed_10m: weatherData.wind_speed
    };
    state.weatherForecast = [];
    const risk = calculateWeatherRisk(weather);

    state.weather = weather;
    updateWeatherUI(weather, risk);
    applyWeatherToRiskModel(risk);
    renderAll();

    showToast('Clima atualizado', `Condição atual: ${weatherData.description}. Risco externo ${weatherData.weather_risk}.`);
  } catch (error) {
    console.warn('API de clima indisponível, usando Open-Meteo direto.', error);

    const endpoint = 'https://api.open-meteo.com/v1/forecast?latitude=-22.2171&longitude=-49.9501&current=temperature_2m,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation,wind_speed_10m&timezone=America%2FSao_Paulo&forecast_days=1';
    try {
      const response = await fetch(endpoint);
      if (!response.ok) throw new Error('Falha ao consultar API de clima');
      const data = await response.json();
      const weather = data.current;
      const now = new Date();
      const currentHour = now.getHours();
      const hourlyTimes = data.hourly?.time || [];
      const hourlyTemp = data.hourly?.temperature_2m || [];
      const hourlyRain = data.hourly?.precipitation || [];
      state.weatherForecast = hourlyTimes
        .map((time, index) => ({ time, temp: hourlyTemp[index], rain: Number(hourlyRain[index] || 0).toFixed(1) }))
        .filter(item => new Date(item.time).getHours() >= currentHour)
        .slice(0, 6)
        .map(item => ({
          hour: new Date(item.time).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          temp: Math.round(item.temp),
          rain: item.rain
        }));
      const risk = calculateWeatherRisk(weather);
      state.weather = weather;
      updateWeatherUI(weather, risk);
      applyWeatherToRiskModel(risk);
      renderAll();
      showToast('Clima atualizado', `Condição atual: ${weatherCodeToInfo(weather.weather_code)[0]}. Risco externo ${risk.label}.`);
      return;
    } catch (fallbackError) {
      console.error(fallbackError);
    }

    const fallback = {
      time: new Date().toISOString(),
      temperature_2m: 25,
      precipitation: 0,
      weather_code: 3,
      wind_speed_10m: 12
    };
    const risk = calculateWeatherRisk(fallback);

    state.weather = fallback;
    state.weatherForecast = [];
    updateWeatherUI(fallback, risk);
    showToast('Clima indisponível', 'Não foi possível consultar a API agora. Mantive dados climáticos de contingência.');
  }
}


function bindEvents() {
  let loginTargetView = 'customerView';
  document.querySelectorAll('.login-role-bubble').forEach(button => {
    button.addEventListener('click', () => {
      loginTargetView = button.dataset.loginTarget || 'customerView';
      document.querySelectorAll('.login-role-bubble').forEach(item => {
        const isActive = item === button;
        item.classList.toggle('active', isActive);
        item.setAttribute('aria-pressed', String(isActive));
      });
    });
  });

  document.getElementById('loginForm').addEventListener('submit', event => {
    event.preventDefault();
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('appScreen').classList.remove('hidden');

    initMap();
    renderAll();
    setView(loginTargetView);
    fetchRealtimeWeather();
    setTimeout(() => state.map.invalidateSize(), 250);

    showToast('Bem-vindo ao NetAlert', 'Sistema operacional carregado com monitoramento em tempo real e priorização técnica.');
  });

  document.getElementById('logoutBtn').addEventListener('click', () => {
    document.getElementById('appScreen').classList.add('hidden');
    document.getElementById('loginScreen').classList.remove('hidden');
  });

  document.querySelectorAll('.nav-btn[data-view]').forEach(button => {
    button.addEventListener('click', () => setView(button.dataset.view));
  });

  document.getElementById('toggleLeftPanelBtn').addEventListener('click', () => {
    document.getElementById('appScreen').classList.toggle('left-collapsed');
    setTimeout(() => state.map?.invalidateSize(), 260);
  });

  document.getElementById('toggleRightPanelBtn').addEventListener('click', () => {
    document.getElementById('appScreen').classList.toggle('right-collapsed');
    setTimeout(() => state.map?.invalidateSize(), 260);
  });

  document.getElementById('simulateBtn').addEventListener('click', simulateAnalysis);

  const weatherPill = document.getElementById('weatherPill');
  if (weatherPill) weatherPill.addEventListener('click', fetchRealtimeWeather);
  document.getElementById('recalculateBtn').addEventListener('click', simulateAnalysis);

  document.getElementById('searchRegion').addEventListener('input', renderAlerts);
  document.getElementById('filterRisk').addEventListener('change', renderAlerts);

  document.getElementById('centerMapBtn').addEventListener('click', () => {
    fitMapToRegions();
  });

  document.getElementById('zoomInBtn').addEventListener('click', () => {
    state.map.zoomIn();
  });

  document.getElementById('zoomOutBtn').addEventListener('click', () => {
    state.map.zoomOut();
  });

  ['layerFiber', 'layerRisk', 'layerCrews', 'layerEvents', 'layerWeatherRisk'].forEach(layerId => {
    const checkbox = document.getElementById(layerId);
    if (checkbox) checkbox.addEventListener('change', syncLayerVisibility);
  });

  document.getElementById('toggleCirclesBtn').addEventListener('click', () => {
    state.circlesVisible = !state.circlesVisible;
    const layerRisk = document.getElementById('layerRisk');
    if (layerRisk) layerRisk.checked = state.circlesVisible;

    if (state.circlesVisible) {
      state.circlesLayer.addTo(state.map);
      showToast('Camada ativada', 'Áreas de risco voltaram a aparecer no mapa.');
    } else {
      state.map.removeLayer(state.circlesLayer);
      showToast('Camada desativada', 'Áreas de risco foram ocultadas. Os marcadores continuam ativos.');
    }
  });

  document.getElementById('reportForm').addEventListener('submit', async event => {
    event.preventDefault();

    const regionName = document.getElementById('reportRegion').value;
    const incident = document.getElementById('reportIncident').value;
    const contract = document.getElementById('reportContract').value;
    const details = document.getElementById('reportDetails').value;
    const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    const region = state.regions.find(r => r.name === regionName);
    try {
      if (!region) throw new Error('Região inválida');
      await apiRequest('/reports', {
        method: 'POST',
        body: JSON.stringify({
          region_id: region.id,
          incident,
          contract,
          details
        })
      });
      await loadInitialDataFromApi();
    } catch (error) {
      state.reports.push({ region: regionName, incident, contract, details, time });
      if (region) {
        region.reports += 1;
        region.incident = incident;
        region.internal = Math.min(36, region.internal + 6);
        region.online = Math.max(45, region.online - 4);
        region.affectedClients = Math.min(1500, region.affectedClients + 90);
        region.sla = 'SLA em risco';
        region.priority = region.priority === 'P4' ? 'P2' : region.priority;
        region.eta = region.eta === '-' ? '1h40' : region.eta;
      }
    }

    event.target.reset();
    renderAll();
    showToast('Reporte enviado', `O incidente em ${regionName} entrou no cálculo de risco da plataforma.`);
  });

  const communicationRegion = document.getElementById('communicationRegion');
  const communicationAudience = document.getElementById('communicationAudience');
  const communicationMessage = document.getElementById('communicationMessage');
  const generateCommunicationBtn = document.getElementById('generateCommunicationBtn');
  const communicationForm = document.getElementById('communicationForm');

  if (generateCommunicationBtn && communicationRegion && communicationMessage) {
    generateCommunicationBtn.addEventListener('click', async () => {
      const region = getRegionByName(communicationRegion.value);
      const audience = communicationAudience?.value || 'customer';
      if (!region) return;
      try {
        const generated = await apiRequest('/communications/generate', {
          method: 'POST',
          body: JSON.stringify({ region_id: region.id, channel: 'WhatsApp', audience })
        });
        communicationMessage.value = generated.message;
      } catch (error) {
        communicationMessage.value = buildCommunicationMessage(enrich(region), audience);
      }
    });
  }

  if (communicationRegion) {
    const refreshCommunicationMessage = () => {
      const region = getRegionByName(communicationRegion.value);
      const audience = communicationAudience?.value || 'customer';
      if (!region || !communicationMessage) return;
      communicationMessage.value = buildCommunicationMessage(enrich(region), audience);
    };

    communicationRegion.addEventListener('change', refreshCommunicationMessage);
    if (communicationAudience) communicationAudience.addEventListener('change', refreshCommunicationMessage);
  }

  if (communicationForm) {
    communicationForm.addEventListener('submit', async event => {
      event.preventDefault();
      const regionName = document.getElementById('communicationRegion').value;
      const message = document.getElementById('communicationMessage').value.trim();
      const channels = [
        ['channelWhatsApp', 'WhatsApp'],
        ['channelSms', 'SMS'],
        ['channelEmail', 'E-mail'],
        ['channelPortal', 'Portal do cliente']
      ].filter(([id]) => document.getElementById(id)?.checked).map(([, label]) => label);

      if (!message) {
        showToast('Mensagem obrigatória', 'Gere ou escreva a mensagem antes de simular o envio.');
        return;
      }
      if (!channels.length) {
        showToast('Canal obrigatório', 'Selecione ao menos um canal de comunicação.');
        return;
      }

      const region = getRegionByName(regionName);
      try {
        if (!region) throw new Error('Região inválida');
        await Promise.all(channels.map(channel => apiRequest('/communications/send', {
          method: 'POST',
          body: JSON.stringify({
            region_id: region.id,
            channel,
            message
          })
        })));
        const communications = await apiRequest('/communications');
        state.communications = communications.map(item => ({
          region: item.region_name,
          message: item.message,
          channels: [item.channel],
          time: new Date(item.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        }));
      } catch (error) {
        state.communications.push({
          region: regionName,
          message,
          channels,
          time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        });
      }

      renderCommunicationHistory();
      showToast('Comunicado enviado', `Comunicação preventiva registrada para ${regionName}.`);
    });
  }

  document.getElementById('saveSettingsBtn').addEventListener('click', () => {
    const critical = Number(document.getElementById('criticalLimit').value);
    const warning = Number(document.getElementById('warningLimit').value);

    if (warning >= critical) {
      showToast('Ajuste inválido', 'O limite de atenção precisa ser menor que o limite crítico.');
      return;
    }

    state.criticalLimit = critical;
    state.warningLimit = warning;
    renderAll();
    showToast('Configurações salvas', 'Os limites de classificação foram atualizados.');
  });
}

async function updateServiceOrderStatus(orderId, status) {
  const order = state.serviceOrders.find(item => item.id === orderId);
  if (!order) return;
  try {
    await apiRequest(`/service-orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    const serviceOrders = await apiRequest('/service-orders');
    state.serviceOrders = serviceOrders.map(item => ({
      id: item.id,
      region: item.region_name,
      priority: item.priority,
      teamId: item.team,
      status: item.status,
      cause: item.cause,
      eta: item.eta,
      sla: item.sla
    }));
  } catch (error) {
    order.status = status;
  }
  renderServiceOrders();
  showToast('Ordem atualizada', `${order.id} alterada para "${status}".`);
}

function openRegionDetail(regionName) {
  renderRegionDetail(regionName);
  if (state.currentView !== 'dashboardView') setView('dashboardView');
}

document.addEventListener('DOMContentLoaded', async () => {
  await loadInitialDataFromApi();
  bindEvents();
  renderAll();
  fetchRealtimeWeather();
  setInterval(fetchRealtimeWeather, state.weatherRefreshMinutes * 60 * 1000);
});

window.prioritize = prioritize;
window.openRegionDetail = openRegionDetail;
window.updateServiceOrderStatus = updateServiceOrderStatus;
window.analyzeRegion = analyzeRegion;
