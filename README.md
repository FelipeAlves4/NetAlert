# NetAlert

Sistema corporativo para a Interfocus prever, monitorar e comunicar instabilidades de rede antes que elas virem queda percebida pelos clientes dos provedores.

O NetAlert foi pensado para três públicos:

- **Interfocus:** acompanha a carteira de provedores, padroniza resposta operacional e demonstra valor com dados.
- **Provedores:** recebem previsibilidade por região, priorização de equipe, risco de SLA e comunicação pronta.
- **Usuários finais:** recebem avisos objetivos, previsão realista e acompanhamento pelo canal correto.

## Estrutura

```text
netalert/
├── frontend/
│   ├── index.html
│   ├── css/styles.css
│   └── js/app.js
└── backend/
    ├── main.py
    ├── database.py
    ├── models.py
    ├── schemas.py
    ├── seed.py
    ├── requirements.txt
    ├── services/
    │   ├── risk_service.py
    │   ├── weather_service.py
    │   ├── order_service.py
    │   └── communication_service.py
    └── netalert.db
```

## 1) Instalar backend

```bash
cd backend
python -m venv venv
```

Linux/Mac:

```bash
source venv/bin/activate
```

Windows:

```powershell
venv\Scripts\activate
```

Instalar dependências:

```bash
pip install -r requirements.txt
```

## 2) Popular o banco

```bash
python seed.py
```

O seed é idempotente: limpa e recria os dados principais.

## 3) Rodar API

```bash
uvicorn main:app --reload
```

## 4) Documentação da API

- Swagger: [http://localhost:8000/docs](http://localhost:8000/docs)

## 5) Rodar frontend

Abra `frontend/index.html` usando Live Server (recomendado) ou servidor local estático.

Exemplo com VS Code Live Server:
- `http://127.0.0.1:5500/frontend/index.html`

## 6) Arquitetura

- Frontend (`HTML/CSS/JS` puro):
  - visualização do mapa,
  - interação do operador,
  - dashboard de provedores,
  - painel de impacto em usuários finais,
  - dashboards e painéis de operação.

- Backend (`FastAPI + SQLite`):
  - dados operacionais,
  - cálculo de score de risco,
  - carteira de provedores,
  - segmentos de usuários finais,
  - insights autônomos de IA operacional,
  - reportes,
  - ordens de serviço,
  - comunicação preventiva,
  - clima em tempo real,
  - resumo executivo.

## 7) Endpoints principais

- `GET /api/providers`: carteira de provedores monitorados pela Interfocus.
- `GET /api/customer-impact`: segmentos de usuários finais impactados por provedor/região.
- `GET /api/autonomous-insights`: sinais pesquisados pela inteligência operacional.
- `GET /api/system-blueprint`: missão, públicos e ciclo operacional do produto.
- `GET /api/executive-summary`: indicadores consolidados de rede, provedores, usuários e SLA.

## 8) Ciclo operacional proposto

1. Coletar sinais internos, reportes de usuários, clima e eventos externos.
2. Calcular risco por região e estimar horizonte de impacto.
3. Priorizar equipe, ordem de serviço e comunicação preventiva.
4. Atualizar provedor e usuário final com linguagem adequada para cada público.
5. Aprender com resolução, reincidência e feedback de atendimento.

## Observações de CORS

O backend aceita:
- `http://localhost:5500`
- `http://127.0.0.1:5500`

`file://` não é recomendado para integração com API; prefira Live Server.
