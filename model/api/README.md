# TSP RAG Chat API

REST API for the TSP Industrial AI Assistant with KPI monitoring.

## Quick Start

```bash
# Install dependencies
pip install -r requirements.txt

# Run the server
python server.py
```

Server will start at `http://localhost:8000`

## API Endpoints

### Chat & Search Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/chat` | Main chat endpoint with intent detection & RAG |
| POST | `/search` | Direct semantic search in knowledge base |
| POST | `/intent` | Classify query intent only |
| GET | `/intents` | List all intent categories |
| GET | `/sources` | List all source documents |

### KPI Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/kpi` | Get all current KPI values |
| GET | `/kpi?category=quality` | Get KPIs filtered by category |
| GET | `/kpi/categories` | List KPI categories |
| GET | `/kpi/definitions` | Get all KPI definitions & thresholds |
| GET | `/kpi/summary` | Get KPI summary statistics |
| GET | `/kpi/alerts` | Get current alerts (warning/critical) |
| GET | `/kpi/{kpi_id}` | Get single KPI value |
| GET | `/kpi/{kpi_id}/history?hours=24` | Get KPI historical data |

### System Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check & system status |
| GET | `/docs` | Swagger UI documentation |
| GET | `/redoc` | ReDoc documentation |

### Interactive Docs

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## Usage Examples

### Chat Request

```bash
curl -X POST "http://localhost:8000/chat" \
  -H "Content-Type: application/json" \
  -d '{"query": "Quelle est la température optimale du réacteur TSP?"}'
```

**Response:**
```json
{
  "query": "Quelle est la température optimale du réacteur TSP?",
  "intent": "process",
  "intent_description": "Questions sur la production TSP (réaction, granulation, séchage)",
  "response": "La température optimale du réacteur TSP est de 104°C...",
  "response_type": "text",
  "sources": ["MC - Atelier TSP", "tsp_improvement_kb"],
  "metadata": {
    "retrieved_chunks": 5,
    "alerts": []
  }
}
```

### Search Request

```bash
curl -X POST "http://localhost:8000/search" \
  -H "Content-Type: application/json" \
  -d '{"query": "granulation", "top_k": 3}'
```

### Intent Classification

```bash
curl -X POST "http://localhost:8000/intent" \
  -H "Content-Type: application/json" \
  -d '{"query": "Quels sont les risques de sécurité?"}'
```

**Response:**
```json
{
  "query": "Quels sont les risques de sécurité?",
  "intent": "safety",
  "description": "Questions sur la sécurité, risques, accidents, substances dangereuses"
}
```

## Integration Example (JavaScript)

```javascript
// Chat with the TSP AI Assistant
async function chat(query) {
  const response = await fetch('http://localhost:8000/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, include_sources: true })
  });
  return response.json();
}

// Usage
const result = await chat("Comment fonctionne le sécheur?");
console.log(result.response);
console.log("Sources:", result.sources);
```

## Integration Example (Python)

```python
import requests

API_URL = "http://localhost:8000"

def chat(query: str) -> dict:
    response = requests.post(
        f"{API_URL}/chat",
        json={"query": query, "include_sources": True}
    )
    return response.json()

# Usage
result = chat("Pourquoi le P2O5 est bas?")
print(f"Intent: {result['intent']}")
print(f"Response: {result['response']}")
print(f"Sources: {result['sources']}")
```

## CORS Configuration

The API allows all origins by default (development mode). For production, edit `server.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-platform.com"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
```

## KPI Categories

| Category | KPIs Included |
|----------|---------------|
| `quality` | P2O5 Total, P2O5 SE, P2O5 SE+SC, Humidité, Granulométrie |
| `production` | Taux de production, Production journalière, Disponibilité, Rendement |
| `process` | Température réacteur, Consommation acide/vapeur, Ratio recyclage |
| `energy` | Consommation énergie, Consommation fuel |
| `environment` | Émission HF, Émission poussières |
| `safety` | Incidents, Presque accidents |

## KPI Status Levels

- `excellent`: Value very close to target
- `good`: Value within acceptable range
- `warning`: Value approaching thresholds
- `critical`: Value outside acceptable range

## KPI Examples

### Get All KPIs

```bash
curl "http://localhost:8000/kpi"
```

### Get Quality KPIs Only

```bash
curl "http://localhost:8000/kpi?category=quality"
```

### Get KPI Alerts

```bash
curl "http://localhost:8000/kpi/alerts"
```

**Response:**
```json
{
  "alerts": [
    {
      "kpi_name": "P2O5 Total",
      "value": 45.2,
      "unit": "%",
      "target": 47.0,
      "status": "warning",
      "message": "P2O5 Total: 45.2% (cible: 47.0%)",
      "timestamp": "2025-12-05T10:30:00"
    }
  ],
  "total": 1
}
```

### Get KPI History

```bash
curl "http://localhost:8000/kpi/p2o5_total/history?hours=24"
```

**Response:**
```json
{
  "kpi_id": "p2o5_total",
  "kpi_name": "P2O5 Total",
  "unit": "%",
  "target": 47.0,
  "history": [
    {"timestamp": "2025-12-04T10:00:00", "value": 46.8, "status": "good"},
    {"timestamp": "2025-12-04T11:00:00", "value": 47.1, "status": "excellent"},
    ...
  ]
}
```

### Get KPI Summary

```bash
curl "http://localhost:8000/kpi/summary"
```

**Response:**
```json
{
  "total_kpis": 18,
  "by_status": {
    "excellent": 8,
    "good": 6,
    "warning": 3,
    "critical": 1
  },
  "by_category": {
    "quality": {"total": 5, "critical": 0, "warning": 1},
    "production": {"total": 4, "critical": 0, "warning": 1},
    ...
  },
  "timestamp": "2025-12-05T10:30:00"
}
```
