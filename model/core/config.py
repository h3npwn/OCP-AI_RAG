"""
Configuration for TSP Industrial RAG System
Following RAG best practices with environment variable support
"""
import os
from pathlib import Path

# =============================================================================
# ENVIRONMENT & PATHS
# =============================================================================
BASE_DIR = Path(__file__).parent.parent
CHUNKS_DIR = BASE_DIR / "chunked_docs" / "json"
CHROMA_DIR = BASE_DIR / "chroma_db"
SENSORS_CONFIG_PATH = BASE_DIR / "config" / "sensors.json"

# =============================================================================
# OLLAMA SETTINGS (overridable via environment)
# =============================================================================
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
EMBED_MODEL = os.getenv("EMBED_MODEL", "nomic-embed-text")
LLM_MODEL = os.getenv("LLM_MODEL", "qwen2.5:7b")
LLM_TEMPERATURE = float(os.getenv("LLM_TEMPERATURE", "0.7"))
INTENT_TEMPERATURE = float(os.getenv("INTENT_TEMPERATURE", "0.1"))

# =============================================================================
# RAG SETTINGS
# =============================================================================
COLLECTION_NAME = os.getenv("COLLECTION_NAME", "tsp_knowledge")
TOP_K = int(os.getenv("TOP_K", "5"))
SIMILARITY_THRESHOLD = float(os.getenv("SIMILARITY_THRESHOLD", "0.3"))

# Embedding dimensions (nomic-embed-text = 768)
EMBEDDING_DIM = int(os.getenv("EMBEDDING_DIM", "768"))

# =============================================================================
# CHUNKING SETTINGS (for future use)
# =============================================================================
CHUNK_SIZE = int(os.getenv("CHUNK_SIZE", "500"))
CHUNK_OVERLAP = int(os.getenv("CHUNK_OVERLAP", "50"))

# =============================================================================
# PROMPTS
# =============================================================================
SYSTEM_PROMPT = os.getenv("SYSTEM_PROMPT", """Tu es un assistant technique expert en production de TSP (Triple Super Phosphate) pour l'usine OCP de Safi.
Tu réponds en français de manière claire, professionnelle et précise.
Si tu ne connais pas la réponse, dis-le clairement.""")

RAG_PROMPT_TEMPLATE = """Tu es un assistant technique expert en production de TSP (Triple Super Phosphate).
Utilise UNIQUEMENT le contexte fourni pour répondre à la question.
Si l'information n'est pas dans le contexte, dis-le clairement.
Réponds en français de manière claire et professionnelle.

CONTEXTE:
{context}

QUESTION: {query}

RÉPONSE:"""

INTENT_PROMPT_TEMPLATE = """Tu es un classificateur d'intentions pour un assistant industriel TSP (Triple Super Phosphate) OCP.

Classifie la requête utilisateur dans UNE de ces catégories:
- process: Questions sur la production TSP (réaction, granulation, séchage, criblage, stockage)
- quality: Questions sur la qualité (P2O5, impuretés, spécifications AFCOME, analyses chimiques)
- safety: Questions sur la sécurité, risques, accidents, substances dangereuses, mesures de protection
- sensors: Questions sur les capteurs, instruments, calibration, maintenance des instruments
- automation: Questions sur les asservissements, bypass, SIS, DCS, régulation, alarmes
- troubleshooting: Diagnostic de problèmes, causes de défauts, solutions, incidents
- calculation: Calculs mathématiques, conversions d'unités, bilans matière, rendements
- data_viz: Demandes de graphiques, courbes, visualisations de données
- process_flow: Demandes de diagrammes de processus, flowcharts, schémas
- general: Conversation générale, salutations, questions hors contexte TSP

EXEMPLES:
- "Quelle est la température du réacteur ?" → process
- "Pourquoi le P2O5 SE+SC est bas ?" → quality  
- "Quels sont les risques dans l'atelier TSP ?" → safety
- "Comment calibrer un capteur de pression ?" → sensors
- "Qu'est-ce qu'un bypass de sécurité ?" → automation
- "La température est trop haute, que faire ?" → troubleshooting
- "Calculer le débit d'acide" → calculation
- "Montre-moi un graphique" → data_viz
- "Dessine le diagramme du process" → process_flow
- "Bonjour" → general

REQUÊTE: {query}

Réponds UNIQUEMENT avec le nom de l'intention, rien d'autre."""

# =============================================================================
# INTENT CATEGORIES - Based on TSP Knowledge Base Documents
# Sources: MC-Atelier TSP, Formation Capteurs, Asservissements, Rapport Qualité, etc.
# =============================================================================
INTENTS = {
    "process": "Questions sur la production TSP (réaction, granulation, séchage, criblage, stockage)",
    "quality": "Questions sur la qualité (P2O5, impuretés, spécifications AFCOME, analyses chimiques)",
    "safety": "Questions sur la sécurité, risques, accidents, substances dangereuses, mesures de protection",
    "sensors": "Questions sur les capteurs, instruments, calibration, maintenance des instruments",
    "automation": "Questions sur les asservissements, bypass, SIS, DCS, régulation, alarmes",
    "troubleshooting": "Diagnostic de problèmes, causes de défauts, solutions, incidents",
    "calculation": "Calculs mathématiques, conversions d'unités, bilans matière, rendements",
    "data_viz": "Demandes de graphiques, courbes, visualisations de données",
    "process_flow": "Demandes de diagrammes de processus, flowcharts, schémas",
    "general": "Conversation générale, salutations, questions hors contexte TSP"
}

# =============================================================================
# TSP PROCESS FLOW (Mermaid diagram)
# =============================================================================
TSP_PROCESS_FLOW = """graph TD
    A[Phosphate Rock<br/>30 t/h] --> B[Grinding Mill]
    B --> C[Ground Rock Storage]
    C --> D[Reactor 20m³<br/>104°C]
    E[H3PO4 42%<br/>38 m³/h] --> D
    F[Steam 6 bar<br/>4 t/h] --> D
    D --> G[Slurry 80°C]
    G --> H[Granulator]
    H --> I[Dryer 314m³]
    I --> J[Screening<br/>2-4mm]
    J --> K[Coating]
    K --> L[TSP Storage]
    J -->|Oversize| M[Crusher]
    M --> J
    J -->|Fines| H
    I --> N[Cyclones<br/>180k Nm³/h]
    N --> O[Gas Scrubber<br/>200 m³/h seawater]
    O --> P[Atmosphere<br/>HF < 5 mg/Nm³]"""

# =============================================================================
# SENSOR CONFIGURATION - Loaded from JSON or defaults
# Source: MC - Atelier TSP.pdf (OCP Safi)
# =============================================================================
def load_sensors_config():
    """Load sensors from JSON file or return defaults."""
    import json
    
    if SENSORS_CONFIG_PATH.exists():
        with open(SENSORS_CONFIG_PATH, 'r', encoding='utf-8') as f:
            return json.load(f)
    
    # Default values from OCP documentation
    return {
        "reactor_temperature": {
            "unit": "°C", "min": 100, "max": 110, "target": 104,
            "description": "Température cuve d'attaque",
            "source": "MC - Atelier TSP.pdf"
        },
        "slurry_temperature": {
            "unit": "°C", "min": 75, "max": 85, "target": 80,
            "description": "Température bouillie sortie",
            "source": "MC - Atelier TSP.pdf"
        },
        "steam_pressure": {
            "unit": "bar", "min": 5, "max": 7, "target": 6,
            "description": "Pression vapeur",
            "source": "MC - Atelier TSP.pdf"
        },
        "acid_flow_rate": {
            "unit": "m³/h", "min": 35, "max": 42, "target": 38,
            "description": "Débit acide phosphorique 42%",
            "source": "MC - Atelier TSP.pdf"
        },
        "rock_feed_rate": {
            "unit": "t/h", "min": 25, "max": 35, "target": 30,
            "description": "Débit phosphate broyé",
            "source": "MC - Atelier TSP.pdf"
        },
        "steam_flow_rate": {
            "unit": "t/h", "min": 3, "max": 5, "target": 4,
            "description": "Débit vapeur",
            "source": "MC - Atelier TSP.pdf"
        },
        "granulator_output_temp": {
            "unit": "°C", "min": 55, "max": 65, "target": 60,
            "description": "Température sortie granulateur",
            "source": "MC - Atelier TSP.pdf"
        },
        "product_humidity": {
            "unit": "%", "min": 8, "max": 12, "target": 10,
            "description": "Humidité produit granulé",
            "source": "MC - Atelier TSP.pdf"
        },
        "dryer_gas_flow": {
            "unit": "kNm³/h", "min": 160, "max": 200, "target": 180,
            "description": "Débit gaz sécheur",
            "source": "MC - Atelier TSP.pdf"
        },
        "scrubber_water_flow": {
            "unit": "m³/h", "min": 180, "max": 220, "target": 200,
            "description": "Débit eau mer laveur",
            "source": "MC - Atelier TSP.pdf"
        },
        "hf_emission": {
            "unit": "mg/Nm³", "min": 0, "max": 5, "target": 2,
            "description": "Émission HF (limite réglementaire: 5 mg/Nm³)",
            "source": "MC - Atelier TSP.pdf"
        },
        "production_rate": {
            "unit": "t/h", "min": 45, "max": 55, "target": 50,
            "description": "Cadence production TSP",
            "source": "MC - Atelier TSP.pdf"
        }
    }

# Load sensors on import
SENSORS = load_sensors_config()

# =============================================================================
# BACKWARD COMPATIBILITY
# =============================================================================
TSP_PROCESS_STEPS = TSP_PROCESS_FLOW  # Alias for old code
